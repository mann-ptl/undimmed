declare module '*.glsl' {
  const program: import('./engine.js').Program
  export default program
}
