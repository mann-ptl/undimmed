export function compileLib(source: string): string
export function compile(source: string): { uniforms: { name: string; type: 'float' | 'vec3' }[]; glsl: string; js: string }
export function compileModule(source: string, libPath: string): string
