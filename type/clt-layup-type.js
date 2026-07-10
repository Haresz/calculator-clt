import { CLTLayerType } from './clt-layer-type.js';
export class CLTLayupType {
    constructor() {
        this.name = 'CLT Layup';
        /**
         * @type {CLTLayerType[]}
         */
        this.layers = [];
    }

    /**
     * Adds a layer to the layup.
     * @param {CLTLayerType} layer 
     */
    addLayer(layer) {
        if (!(layer instanceof CLTLayerType)) throw new Error('Layer must be an instance of CLTLayerType.');
        this.layers.push(layer);
    }

    /**
     * Gets the number of layers in the layup.
     * @returns number
     */
    getLayerCount() {
        return this.layers.length;
    }

    /**
     * Gets the total thickness of the layup by summing the thickness of all layers.
     * @returns number
     */
    getTotalThickness() {
        return this.layers.reduce((total, layer) => total + layer.thickness, 0);
    }
}