import ts from "typescript";
import * as pathModule from "path";
import * as fsModule from "fs";

const path = pathModule;
const fs = fsModule;

interface MessageExport {
  fileName: string;
  exportName: string;
  isWrappedInMsg: boolean;
}

interface UsageViolation {
  fileName: string;
  line: number;
  column: number;
  exportName: string;
  sourceFile: string;
  message: string;
}

/**
 * Analyzes cross-file message usage patterns.
 * Tracks which exports are wrapped in msg() and ensures they're only used
 * within useMessages() context.
 */
export class MessageUsageAnalyzer {
  private program: ts.Program | null = null;
  private messageExports: Map<string, MessageExport> = new Map();
  private sourceFileCache: Map<string, ts.SourceFile> = new Map();
  private violations: UsageViolation[] = [];
  private fileContentOverrides: Map<string, string>;

  constructor(
    configFile: string = "tsconfig.json",
    fileContentOverrides: Map<string, string> = new Map()
  ) {
    this.fileContentOverrides = fileContentOverrides;
    const configPath = ts.findConfigFile(
      process.cwd() as string,
      ts.sys.fileExists,
      configFile
    );

    if (!configPath) {
      throw new Error(`Could not find ${configFile}`);
    }

    const configSource = ts.readConfigFile(configPath, ts.sys.readFile);
    const config = ts.parseJsonConfigFileContent(
      configSource.config,
      ts.sys,
      path.dirname(configPath)
    );

    // Create a custom CompilerHost that doesn't cache files
    // This ensures we always read fresh file contents from disk or from overrides
    const host: ts.CompilerHost = {
      getSourceFile: (fileName, languageVersion) => {
        // Check if we have an override for this file (from ESLint's in-memory buffer)
        let sourceText = this.fileContentOverrides.get(fileName);

        if (!sourceText) {
          sourceText = ts.sys.readFile(fileName);
        }

        if (sourceText === undefined) {
          return undefined;
        }
        return ts.createSourceFile(
          fileName,
          sourceText,
          languageVersion,
          true
        );
      },
      getDefaultLibFileName: () => ts.getDefaultLibFilePath(config.options),
      writeFile: () => {},
      getCurrentDirectory: () => process.cwd() as string,
      getDirectories: (path: string) => ts.sys.getDirectories(path),
      fileExists: (fileName: string) => ts.sys.fileExists(fileName),
      readFile: (fileName: string) => ts.sys.readFile(fileName),
      getCanonicalFileName: (fileName: string) =>
        ts.sys.useCaseSensitiveFileNames ? fileName : fileName.toLowerCase(),
      useCaseSensitiveFileNames: () => ts.sys.useCaseSensitiveFileNames,
      getNewLine: () => ts.sys.newLine,
    };

    this.program = ts.createProgram(
      config.fileNames,
      config.options,
      host
    );
  }

  /**
   * Run the analysis
   */
  analyze(): UsageViolation[] {
    if (!this.program) {
      throw new Error("Program not initialized");
    }

    this.violations = [];
    this.messageExports.clear();
    this.sourceFileCache.clear();

    // Phase 1: Collect all message exports
    this.collectMessageExports();

    // Phase 2: Track re-exports (follow re-export chains)
    this.collectReexports();

    // Phase 3: Check usage of message exports
    this.checkMessageUsage();

    return this.violations;
  }

  /**
   * Phase 1: Find all exports that are wrapped in msg()
   */
  private collectMessageExports(): void {
    if (!this.program) {
      throw new Error("Program not initialized");
    }

    const sourceFiles = this.program.getSourceFiles();

    for (const sourceFile of sourceFiles) {
      // Skip node_modules and declaration files
      if (
        sourceFile.isDeclarationFile ||
        sourceFile.fileName.includes("node_modules")
      ) {
        continue;
      }

      this.sourceFileCache.set(sourceFile.fileName, sourceFile);

      ts.forEachChild(sourceFile, (node) => {
        // Look for: export const X = msg(...)
        if (ts.isVariableStatement(node)) {
          const hasExportModifier = node.modifiers?.some(
            (mod) => mod.kind === ts.SyntaxKind.ExportKeyword
          );

          if (!hasExportModifier) return;

          for (const decl of node.declarationList.declarations) {
            if (
              ts.isIdentifier(decl.name) &&
              decl.initializer &&
              ts.isCallExpression(decl.initializer)
            ) {
              const callExpr = decl.initializer;
              const funcName = this.getCallExpressionName(callExpr);

              // Check if this is a msg() call
              if (funcName === "msg") {
                const exportName = decl.name.text;
                const key = `${sourceFile.fileName}:${exportName}`;
                this.messageExports.set(key, {
                  fileName: sourceFile.fileName,
                  exportName,
                  isWrappedInMsg: true,
                });
              }
            }
          }
        }

        // Look for: export const X = msg`template`
        if (ts.isVariableStatement(node)) {
          const hasExportModifier = node.modifiers?.some(
            (mod) => mod.kind === ts.SyntaxKind.ExportKeyword
          );

          if (!hasExportModifier) return;

          for (const decl of node.declarationList.declarations) {
            if (
              ts.isIdentifier(decl.name) &&
              decl.initializer &&
              ts.isTaggedTemplateExpression(decl.initializer)
            ) {
              const taggedTemplate = decl.initializer;
              const tagName = this.getExpressionName(taggedTemplate.tag);

              if (tagName === "msg") {
                const exportName = decl.name.text;
                const key = `${sourceFile.fileName}:${exportName}`;
                this.messageExports.set(key, {
                  fileName: sourceFile.fileName,
                  exportName,
                  isWrappedInMsg: true,
                });
              }
            }
          }
        }

        // Look for: export const X = [msg(...), msg(...)]
        if (ts.isVariableStatement(node)) {
          const hasExportModifier = node.modifiers?.some(
            (mod) => mod.kind === ts.SyntaxKind.ExportKeyword
          );

          if (!hasExportModifier) return;

          for (const decl of node.declarationList.declarations) {
            if (
              ts.isIdentifier(decl.name) &&
              decl.initializer &&
              ts.isArrayLiteralExpression(decl.initializer)
            ) {
              const arrayExpr = decl.initializer;
              // Check if array contains msg() calls
              const containsMsg = arrayExpr.elements.some((elem) => {
                if (!elem) return false;
                if (ts.isCallExpression(elem)) {
                  return this.getCallExpressionName(elem) === "msg";
                }
                return false;
              });

              if (containsMsg) {
                const exportName = decl.name.text;
                const key = `${sourceFile.fileName}:${exportName}`;
                this.messageExports.set(key, {
                  fileName: sourceFile.fileName,
                  exportName,
                  isWrappedInMsg: true,
                });
              }
            }
          }
        }

        // Look for: export const X = { key: msg(...), ... }
        if (ts.isVariableStatement(node)) {
          const hasExportModifier = node.modifiers?.some(
            (mod) => mod.kind === ts.SyntaxKind.ExportKeyword
          );

          if (!hasExportModifier) return;

          for (const decl of node.declarationList.declarations) {
            if (
              ts.isIdentifier(decl.name) &&
              decl.initializer &&
              ts.isObjectLiteralExpression(decl.initializer)
            ) {
              const objExpr = decl.initializer;
              // Check if object has properties with msg() calls
              const containsMsg = objExpr.properties.some((prop) => {
                if (ts.isPropertyAssignment(prop) && prop.initializer) {
                  if (ts.isCallExpression(prop.initializer)) {
                    return this.getCallExpressionName(prop.initializer) === "msg";
                  }
                }
                return false;
              });

              if (containsMsg) {
                const exportName = decl.name.text;
                const key = `${sourceFile.fileName}:${exportName}`;
                this.messageExports.set(key, {
                  fileName: sourceFile.fileName,
                  exportName,
                  isWrappedInMsg: true,
                });
              }
            }
          }
        }

        // Look for: export function X() { return msg(...); }
        if (ts.isFunctionDeclaration(node)) {
          const hasExportModifier = node.modifiers?.some(
            (mod) => mod.kind === ts.SyntaxKind.ExportKeyword
          );

          if (!hasExportModifier || !node.name) return;

          // Check if function returns msg()
          const returnsMsg = this.functionReturnsMsg(node);
          if (returnsMsg) {
            const exportName = node.name.text;
            const key = `${sourceFile.fileName}:${exportName}`;
            this.messageExports.set(key, {
              fileName: sourceFile.fileName,
              exportName,
              isWrappedInMsg: true,
            });
          }
        }

        // Look for: export default msg(...)
        if (ts.isExportAssignment(node)) {
          if (
            ts.isCallExpression(node.expression) &&
            this.getCallExpressionName(node.expression) === "msg"
          ) {
            const key = `${sourceFile.fileName}:default`;
            this.messageExports.set(key, {
              fileName: sourceFile.fileName,
              exportName: "default",
              isWrappedInMsg: true,
            });
          }
        }
      });
    }
  }

  /**
   * Phase 2: Track re-exports - follow chains of re-exports back to original msg() wrapped exports
   */
  private collectReexports(): void {
    if (!this.program) {
      throw new Error("Program not initialized");
    }

    const sourceFiles = this.program.getSourceFiles();

    // We need to iterate multiple times to handle chains of re-exports
    // e.g., A exports msg() -> B re-exports A -> C re-exports B
    let changed = true;
    let iterations = 0;
    const maxIterations = 10; // Prevent infinite loops

    while (changed && iterations < maxIterations) {
      changed = false;
      iterations++;

      for (const sourceFile of sourceFiles) {
        if (
          sourceFile.isDeclarationFile ||
          sourceFile.fileName.includes("node_modules")
        ) {
          continue;
        }

        // Build a map of what's imported in this file
        const importedIdentifiers = new Map<
          string,
          { sourceFileName: string; exportName: string }
        >();

        ts.forEachChild(sourceFile, (node) => {
          if (ts.isImportDeclaration(node) && node.importClause) {
            const moduleSpecifier = node.moduleSpecifier;
            if (!ts.isStringLiteral(moduleSpecifier)) return;

            const importedFrom = moduleSpecifier.text;
            const importedFileNameOrNull = this.resolveImport(
              importedFrom,
              sourceFile.fileName
            );

            if (!importedFileNameOrNull) return;

            // Track named imports
            if (node.importClause.namedBindings) {
              if (ts.isNamedImports(node.importClause.namedBindings)) {
                for (const specifier of node.importClause.namedBindings
                  .elements) {
                  const exportName =
                    specifier.propertyName?.text || specifier.name.text;
                  const localName = specifier.name.text;

                  importedIdentifiers.set(localName, {
                    sourceFileName: importedFileNameOrNull,
                    exportName,
                  });
                }
              }
            }
          }
        });

        // Now look for re-exports: export const X = Y
        ts.forEachChild(sourceFile, (node) => {
          if (ts.isVariableStatement(node)) {
            const hasExportModifier = node.modifiers?.some(
              (mod) => mod.kind === ts.SyntaxKind.ExportKeyword
            );

            if (!hasExportModifier) return;

            for (const decl of node.declarationList.declarations) {
              if (
                ts.isIdentifier(decl.name) &&
                decl.initializer &&
                ts.isIdentifier(decl.initializer)
              ) {
                const exportName = decl.name.text;
                const identifierName = decl.initializer.text;

                // Check if this identifier was imported from a file with message exports
                const importedInfo = importedIdentifiers.get(identifierName);
                if (importedInfo) {
                  const sourceKey = `${importedInfo.sourceFileName}:${importedInfo.exportName}`;
                  if (this.messageExports.has(sourceKey)) {
                    // This is a re-export of a message export!
                    const reexportKey = `${sourceFile.fileName}:${exportName}`;
                    if (!this.messageExports.has(reexportKey)) {
                      this.messageExports.set(reexportKey, {
                        fileName: sourceFile.fileName,
                        exportName,
                        isWrappedInMsg: true,
                      });
                      changed = true;
                    }
                  }
                }
              }
            }
          }
        });
      }
    }
  }

  /**
   * Phase 3: Check all usages of message exports
   */
  private checkMessageUsage(): void {
    if (!this.program) {
      throw new Error("Program not initialized");
    }

    const sourceFiles = this.program.getSourceFiles();

    for (const sourceFile of sourceFiles) {
      if (
        sourceFile.isDeclarationFile ||
        sourceFile.fileName.includes("node_modules")
      ) {
        continue;
      }

      const importedMessages = this.getImportedMessages(sourceFile);

      // For each imported message export, check how it's used
      for (const [localName, { sourceFileName, exportName }] of importedMessages) {
        this.checkUsageInFile(
          sourceFile,
          localName,
          sourceFileName,
          exportName
        );
      }
    }
  }

  /**
   * Get all imported identifiers that are message-wrapped exports
   */
  private getImportedMessages(
    sourceFile: ts.SourceFile
  ): Map<string, { sourceFileName: string; exportName: string }> {
    const importedMessages = new Map<
      string,
      { sourceFileName: string; exportName: string }
    >();

    ts.forEachChild(sourceFile, (node) => {
      if (ts.isImportDeclaration(node) && node.importClause) {
        const moduleSpecifier = node.moduleSpecifier;
        if (!ts.isStringLiteral(moduleSpecifier)) return;

        const importedFrom = moduleSpecifier.text;
        const importedFileNameOrNull = this.resolveImport(
          importedFrom,
          sourceFile.fileName
        );

        if (!importedFileNameOrNull) return;

        const importedFileName = importedFileNameOrNull;

        // Handle named imports: import { foo, bar } from "./module"
        if (node.importClause.namedBindings) {
          if (ts.isNamedImports(node.importClause.namedBindings)) {
            for (const specifier of node.importClause.namedBindings.elements) {
              const exportName = specifier.propertyName?.text || specifier.name.text;
              const localName = specifier.name.text;

              const key = `${importedFileName}:${exportName}`;
              if (this.messageExports.has(key)) {
                importedMessages.set(localName, {
                  sourceFileName: importedFileName,
                  exportName,
                });
              }
            }
          }
        }

        // Handle default import: import foo from "./module"
        if (node.importClause.name) {
          const localName = node.importClause.name.text;
          const key = `${importedFileName}:default`;
          if (this.messageExports.has(key)) {
            importedMessages.set(localName, {
              sourceFileName: importedFileName,
              exportName: "default",
            });
          }
        }
      }
    });

    return importedMessages;
  }

  /**
   * Check how an imported message is used in a file
   */
  private checkUsageInFile(
    sourceFile: ts.SourceFile,
    identifierName: string,
    sourceFileName: string,
    exportName: string
  ): void {
    // Walk through the AST looking for usages
    // We need to set parent references manually since the TS API doesn't do it automatically
    const visit = (node: ts.Node, parent?: ts.Node) => {
      // Set parent reference
      (node as any).parent = parent;

      if (ts.isIdentifier(node) && node.text === identifierName) {
        // Found a reference to the imported message
        // Check if it's wrapped in useMessages() call
        const nodeParent = node.parent;

        if (nodeParent && ts.isCallExpression(nodeParent) && nodeParent.expression === node) {
          // This is like: translatedString()
          // Check if we're in a useMessages() context
          if (!this.isInUseMessagesCall(nodeParent)) {
            const { line, character } = sourceFile.getLineAndCharacterOfPosition(
              node.getStart()
            );
            this.violations.push({
              fileName: sourceFile.fileName,
              line: line + 1,
              column: character + 1,
              exportName,
              sourceFile: sourceFileName,
              message: `Message export "${exportName}" from ${path.basename(sourceFileName)} must be wrapped in useMessages() context`,
            });
          }
        } else if (nodeParent && !this.isInUseMessagesCall(node)) {
          // Message is being used without being wrapped in useMessages()
          // But skip if it's just being referenced in certain contexts
          const skipContexts = [
            ts.SyntaxKind.VariableDeclaration,
            ts.SyntaxKind.PropertyAssignment,
            ts.SyntaxKind.ShorthandPropertyAssignment,
            ts.SyntaxKind.ImportSpecifier,
            ts.SyntaxKind.ExportSpecifier,
            ts.SyntaxKind.ImportClause,
          ];

          if (!skipContexts.includes(nodeParent.kind)) {
            const { line, character } = sourceFile.getLineAndCharacterOfPosition(
              node.getStart()
            );

            this.violations.push({
              fileName: sourceFile.fileName,
              line: line + 1,
              column: character + 1,
              exportName,
              sourceFile: sourceFileName,
              message: `Message export "${exportName}" is used raw. Wrap with useMessages()`,
            });
          }
        }
      }

      ts.forEachChild(node, (child) => visit(child, node));
    };

    visit(sourceFile);
  }

  /**
   * Check if a node is inside a useMessages() call
   */
  private isInUseMessagesCall(node: ts.Node): boolean {
    let current: ts.Node | undefined = node;

    while (current) {
      if (ts.isCallExpression(current)) {
        const funcName = this.getCallExpressionName(current);
        if (funcName === "m" || funcName === "useMessages") {
          return true;
        }
      }

      current = current.parent;
    }

    return false;
  }

  /**
   * Check if file uses the useMessages hook
   */
  private hasUseMessagesHook(sourceFile: ts.SourceFile): boolean {
    let hasHook = false;

    ts.forEachChild(sourceFile, (node) => {
      if (ts.isImportDeclaration(node)) {
        const moduleSpecifier = node.moduleSpecifier;
        if (ts.isStringLiteral(moduleSpecifier)) {
          if (
            moduleSpecifier.text.includes("gt-next") ||
            moduleSpecifier.text.includes("gt-react")
          ) {
            if (node.importClause?.namedBindings) {
              if (ts.isNamedImports(node.importClause.namedBindings)) {
                for (const spec of node.importClause.namedBindings.elements) {
                  if (spec.propertyName?.text === "useMessages" || spec.name.text === "useMessages") {
                    hasHook = true;
                  }
                }
              }
            }
          }
        }
      }
    });

    return hasHook;
  }

  /**
   * Check if a function declaration returns a msg() call
   */
  private functionReturnsMsg(node: ts.FunctionDeclaration): boolean {
    if (!node.body) return false;

    let returnsMsg = false;

    // Walk the function body looking for return statements
    const visit = (n: ts.Node) => {
      if (ts.isReturnStatement(n)) {
        if (n.expression) {
          if (
            ts.isCallExpression(n.expression) &&
            this.getCallExpressionName(n.expression) === "msg"
          ) {
            returnsMsg = true;
            return;
          }
        }
      }
      ts.forEachChild(n, visit);
    };

    visit(node.body);
    return returnsMsg;
  }

  /**
   * Resolve an import path to an actual file path
   */
  private resolveImport(
    importPath: string,
    fromFile: string
  ): string | null {
    // Handle relative imports
    if (importPath.startsWith(".")) {
      let resolvedPath = path.resolve(path.dirname(fromFile), importPath);

      // Try with different extensions
      const extensions = [".ts", ".tsx", ".js", ".jsx"];
      for (const ext of extensions) {
        const withExt = resolvedPath + ext;
        if (fs.existsSync(withExt)) {
          return withExt;
        }
      }

      // Try as directory with index
      for (const ext of extensions) {
        const indexPath = path.join(resolvedPath, `index${ext}`);
        if (fs.existsSync(indexPath)) {
          return indexPath;
        }
      }
    }

    return null;
  }

  /**
   * Get the name of what's being called in a call expression
   */
  private getCallExpressionName(node: ts.CallExpression): string | null {
    return this.getExpressionName(node.expression);
  }

  /**
   * Get the name of an expression
   */
  private getExpressionName(expr: ts.Expression): string | null {
    if (ts.isIdentifier(expr)) {
      return expr.text;
    }

    if (ts.isPropertyAccessExpression(expr)) {
      return expr.name.text;
    }

    return null;
  }

  /**
   * Format violations for output
   */
  formatViolations(): string {
    if (this.violations.length === 0) {
      return "No violations found.";
    }

    return this.violations
      .map(
        (v) =>
          `${v.fileName}:${v.line}:${v.column}: ${v.message}`
      )
      .join("\n");
  }

  /**
   * Get violations as ESLint-compatible format
   */
  getEslintCompatibleOutput(): Record<
    string,
    Array<{ line: number; column: number; message: string }>
  > {
    const output: Record<
      string,
      Array<{ line: number; column: number; message: string }>
    > = {};

    for (const violation of this.violations) {
      if (!output[violation.fileName]) {
        output[violation.fileName] = [];
      }

      output[violation.fileName].push({
        line: violation.line,
        column: violation.column,
        message: violation.message,
      });
    }

    return output;
  }
}
