import { CLTLayerPropertiesType } from '../type/clt-layer-properties-type.js';
import { PanelPropertiesType } from '../type/panel-properties-type.js';
/**
 * Class Panel Properties is used to calculate the properties of panel CLT Layup.
 * Panel properties can calculate
 *  - Shear Analogy Method
 *  - Gamma Method
 * 
 * How to use : 
 * calculate(CLTLayup) => PanelProperties
 */

// Base class for panel properties
export class PanelProperties {
    calculate(cltLayup) {
        throw new Error('calculate method must be implemented by subclasses');
    }
}

export class ShearAnalogyMethod extends PanelProperties {
    calculate(cltLayup) {
        const b_eff = 1000;
        const layerProps = [];
        const totalThickness = cltLayup.getTotalThickness();

        let accumulatedThicknessFromTop = 0;

        for (let layer of cltLayup.layers) {
            const yFromTop = accumulatedThicknessFromTop + (layer.thickness / 2);
            const yCenter = totalThickness - yFromTop;

            const props = new CLTLayerPropertiesType(layer, yCenter, b_eff);
            layerProps.push(props);

            accumulatedThicknessFromTop += layer.thickness;
        }

        let sumEAy = 0;
        let sumEA = 0;

        layerProps.forEach((lp) => {
            const E_i = lp.getE();
            const A_i = lp.getArea();
            const y_i = lp.yCenter;

            sumEAy += E_i * A_i * y_i;
            sumEA += E_i * A_i;
        });

        // Calculate the global neutral axis (y_NA)
        const yNa = sumEAy / sumEA;

        // Calculate the effective flexural stiffness (EI_eff) of the panel
        let B_A = 0; // Total Kekakuan Murni
        let B_B = 0; // Total Efek Tuas (Steiner)
        let EI_eff = 0; // Total Kekakuan Lentur Panel

        layerProps.forEach((lp) => {
            const E_i = lp.getE();
            const A_i = lp.getArea();
            const I_local = lp.getLocalInertia();

            lp.a_i = Math.abs(lp.yCenter - yNa);

            // Pelat A: E_i * I_local
            const pelatA = E_i * I_local;

            // Pelat B: E_i * A_i * a_i^2
            const pelatB = E_i * A_i * Math.pow(lp.a_i, 2);

            lp.layer_EI = pelatA + pelatB;

            B_A += pelatA;
            B_B += pelatB;
            EI_eff += lp.layer_EI;
        });

        const result = new PanelPropertiesType();
        result.layers = layerProps;
        result.globalNeutralAxis = yNa;
        result.effectiveFlexuralStiffness = EI_eff;
        result.pelatA = B_A;
        result.pelatB = B_B;
        return result;
    }
}

export class GammaMethod extends PanelProperties {
    /**
     * 
     * @param {CLTLayupType} cltLayup 
     * @param {number} Lref Reference length in mm (default is 5000 mm)
     */
    calculate(cltLayup, Lref = 5000) {
        const b_eff = 1000; // Effective width in mm
        const layerProps = [];
        const totalThickness = cltLayup.getTotalThickness();

        let acumulatedThiknessFromTop = 0;

        // find the exact center point (y-coordinate) of each layer, using the very bottom of the CLT panel as our reference point (0 mm).
        for (let layer of cltLayup.layers) {
            const yFromTop = acumulatedThiknessFromTop + (layer.thickness / 2); // space from top to the center of the layer
            const yCenter = totalThickness - yFromTop; // space from the bottom to the center of the layer (y=0 at bottom)

            const props = new CLTLayerPropertiesType(layer, yCenter, b_eff);
            layerProps.push(props);

            acumulatedThiknessFromTop += layer.thickness;
        }

        // calculate gamma factors (y)
        const coreIndex = Math.floor(layerProps.length / 2);

        layerProps.forEach((layerProp, index) => {
            const layer = layerProp.layer;

            if (layer.angle == 90) {
                layerProp.gamma = 0;
                return
            }

            if (index == coreIndex) {
                layerProp.gamma = 1;
                return
            }

            const adjecentTransverseIndex = index < coreIndex ? index + 1 : index - 1;
            const transverseLayer = layerProps[adjecentTransverseIndex];

            if (!transverseLayer) {
                layerProp.gamma = 1;
                return
            }

            const d_i = transverseLayer.layer.thickness
            const G_R = transverseLayer.layer.getEfectiveG();
            const E_i = layerProp.getE();
            const A_i = layerProp.getArea();

            const piSquared = Math.pow(Math.PI, 2);
            const LrefSquared = Math.pow(Lref, 2);

            const denominator = 1 + ((piSquared * E_i * A_i * d_i) / (LrefSquared * G_R * b_eff));

            layerProp.gamma = 1 / denominator;
        })

        let sumGammaEAy = 0;
        let sumGammaEA = 0;

        layerProps.forEach((lp) => {
            const E_i = lp.getE();
            const A_i = lp.getArea();
            const y_i = lp.yCenter;
            const gamma = lp.gamma;

            sumGammaEAy += gamma * E_i * A_i * y_i;
            sumGammaEA += gamma * E_i * A_i;
        })

        const yNa = sumGammaEAy / sumGammaEA; // Neutral axis position

        let EI_eff = 0;
        let B_A = 0; // Pelat A
        let B_B = 0; // Pelat B

        layerProps.forEach((lp) => {
            const E_i = lp.getE();
            const A_i = lp.getArea();
            const y_i = lp.yCenter;
            const I_i = lp.getLocalInertia();
            const gamma = lp.gamma;

            lp.a_i = Math.abs(lp.yCenter - yNa); // distance from neutral axis

            const _layer_EI = (E_i * I_i) + (gamma * E_i * A_i * Math.pow(lp.a_i, 2));
            lp.layer_EI = _layer_EI;

            B_A += E_i * I_i;
            B_B += gamma * E_i * A_i * Math.pow(lp.a_i, 2);
            EI_eff += _layer_EI;
        });

        const result = new PanelPropertiesType();
        result.layers = layerProps;
        result.globalNeutralAxis = yNa;
        result.effectiveFlexuralStiffness = EI_eff;
        result.pelatA = B_A;
        result.pelatB = B_B;
        return result;
    }
}

