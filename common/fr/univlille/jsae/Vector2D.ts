/*
Sources : 
- https://www.youtube.com/watch?v=Xq2NfPS29oE 
- https://www.youtube.com/watch?v=7ny19lk52RU
- https://docs.unity3d.com/6000.3/Documentation/Manual/scripting-vectors.html
*/

export class Vector2D {
	x: number;
	y: number;
	r: number;

	constructor(x: number, y: number) {
		this.x = x;
		this.y = y;
		this.r = Math.sqrt(x * x + y * y);
	}

	normalize() {
		if (this.r == 0) {
			return null;
		} else {
			return new Vector2D(this.x / this.r, this.y / this.r);
		}
	}

	isNull() {
		return (this.x == 0 && this.y == 0);
	}
}
