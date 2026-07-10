export class MaterialGrade {
    /**
     * Creates a new material grade.
     * @param {string} name // Name of the material grade.
     * @param {number} e  // Young's modulus in the longitudinal direction.
     * @param {number} e90  // Young's modulus in the transverse direction.
     * @param {number} g // Shear modulus in the longitudinal direction.
     * @param {number} g90 // Shear modulus in the transverse direction.
     */
    constructor(name, e, e90, g, g90) {
        this.name = name;
        this.e = e;
        this.e90 = e90;
        this.g = g;
        this.g90 = g90;
    }

    /**
     * Gets the standard material grade for a given name.
     * @param {string} gradeName 
     * @returns MaterialGrade
     */
    static getStandardGrades(gradeName) {
        const gradeDatas = {
            "MGP10": new MaterialGrade("MGP10", 1100, 110, 687.5, 62.5),
            // "MGP10": new MaterialGrade("MGP10", 10000, 333, 670, 67),
            "MGP12": new MaterialGrade("MGP12", 12000, 400, 800, 80),
        }

        if (!gradeDatas[gradeName]) {
            throw new Error(`Material grade ${gradeName} is not defined.`);
        }

        return gradeDatas[gradeName];
    }
}