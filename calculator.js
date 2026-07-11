import { MaterialGrade } from './type/material-grade-type.js';
import { CLTLayerType } from './type/clt-layer-type.js';
import { CLTLayupType } from './type/clt-layup-type.js';
import { GammaMethod, ShearAnalogyMethod } from './calculation/panel-properties.js';

/**
 * This class organizes the input data for panel calculation.
 */
export class CalculatorService {

    static execute(inputData) {
        const { method, spanMm, masterGrade, customGradeData, layersData } = inputData;

        let customGlobalMaterial = null;
        if (masterGrade === 'custom' && customGradeData) {
            customGlobalMaterial = new MaterialGrade(
                customGradeData.name || 'CustomWood',
                customGradeData.e0 || 0,
                customGradeData.e90 || 0,
                customGradeData.g0 || 0,
                customGradeData.g90 || 0
            );
        }

        const panel = new CLTLayupType();

        layersData.forEach((layer) => {
            let layerMaterial;

            if (layer.material === 'custom' && customGlobalMaterial) {
                layerMaterial = customGlobalMaterial;
            } else {
                layerMaterial = MaterialGrade.getStandardGrades ?
                    MaterialGrade.getStandardGrades(layer.material.toUpperCase()) :
                    new MaterialGrade("MGP10", 1100, 110, 687.5, 62.5);
            }

            panel.addLayer(new CLTLayerType(layerMaterial, layer.thickness, layer.angle));
        });

        let result;
        if (method === 'gamma') {
            const calculator = new GammaMethod();
            result = calculator.calculate(panel, spanMm);
        } else {
            if (!CalculatorService.isSymmetric(panel)) {
                alert("Calculation blocked: Layup must be symmetric for Shear Analogy.");
                return null;
            }
            const calculator = new ShearAnalogyMethod();
            result = calculator.calculate(panel);
        }

        return result;
    }

    static isSymmetric(layup) {
        const layers = layup.layers;
        const n = layers.length;
        for (let i = 0; i < Math.floor(n / 2); i++) {
            const top = layers[i];
            const bottom = layers[n - 1 - i];
            if (top.material.name !== bottom.material.name ||
                top.angle !== bottom.angle ||
                top.thickness !== bottom.thickness) {
                return false;
            }
        }
        return true;
    }
}