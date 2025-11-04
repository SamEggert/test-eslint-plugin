// This file contains intentional violations for testing the no-console-log rule

function doSomething() {
  console.log('Starting process');
  const result = 42;
  console.log('Result:', result);
  return result;
}

function anotherFunction() {
  console.log('Debug info');
  // This should trigger warnings
}

doSomething();
anotherFunction();
