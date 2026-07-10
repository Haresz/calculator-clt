export class CLTLayerType {
    /**
     * Creates a new CLT layer type.
     * @param {MaterialGrade} material 
     * @param {number} thickness 
     * @param {number} angle (in degrees, 0 for longitudinal, 90 for transverse)
     */
    constructor(material, thickness, angle) {
        this.material = material;
        this.thickness = thickness;
        this.angle = angle;
    }

    /**
     * Gets the effective Young's modulus (E) for the layer based on its angle.
     * @returns {number} Effective Young's modulus.
     */
    getEfectiveE() {
        if (this.angle === 0) {
            return this.material.e;
        } else if (this.angle === 90) {
            return this.material.e90;
        }
        throw new Error(`Effective E calculation for angle ${this.angle} is not implemented.`);
    }

    /**
     * Gets the effective shear modulus (G) for the layer based on its angle.
     * @returns {number} Effective shear modulus.
     */
    getEfectiveG() {
        if (this.angle === 0) {
            return this.material.g;
        } else if (this.angle === 90) {
            return this.material.g90;
        }
        throw new Error(`Effective G calculation for angle ${this.angle} is not implemented.`);
    }
} 