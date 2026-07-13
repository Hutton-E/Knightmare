export class Renderer {

    constructor(height: Int32Array, width: Int32Array, private win: Object) {
        win.fillStyle = "black";
        win.fillRect(0, 0, width, height);
    }
}