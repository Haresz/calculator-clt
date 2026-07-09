class CLTLayerPropertiesType {
    /**
     * Create structure for layer properties
     * @param {CLTLayerType} layer 
     * @param {number} yCenter 
     * @param {number} effectiveWidth 
     */
    constructor(layer, yCenter, effectiveWidth = 1000) {
        this.layer = layer; // Instance of CLTLayerType
        this.yCenter = yCenter;
        this.effectiveWidth = effectiveWidth;
    }

    /**
     * Calculates the area of the layer based on its effective width and height.
     * @returns {number} Area of the layer.
     */
    getArea() {
        return this.effectiveWidth * this.layer.height;
    }

    /**
     * Calculates the local inertia of the layer based on its effective width and height.
     * @returns {number} Local inertia of the layer. 
     * I = (b_eff * thickness^3) / 12
     */
    getLocalInertia() {
        return (this.effectiveWidth * Math.pow(this.layer.height, 3)) / 12;
    }

    /**
     * gets the effective Young's modulus (E) of the layer based on its material properties and orientation.
     * @returns {number}
     */
    getE() {
        return this.layer.getEfectiveE();
    }
}