declare module "versor" {
    type Rotation = [number, number, number?];
    type Quaternion = [number, number, number, number];
    type Cartesian = [number, number, number];

    interface Versor {
        (euler: Rotation): Quaternion;
        cartesian(coords: [number, number]): Cartesian;
        rotation(q: Quaternion): Rotation;
        multiply(a: Quaternion, b: Quaternion): Quaternion;
        delta(v0: Cartesian, v1: Cartesian): Quaternion;
    }

    const versor: Versor;
    export default versor;
}