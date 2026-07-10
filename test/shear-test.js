import { MaterialGrade } from '../type/material-grade-type.js'; // Sesuaikan path jika perlu
import { CLTLayerType } from '../type/clt-layer-type.js';
import { CLTLayupType } from '../type/clt-layup-type.js';
import { ShearAnalogyMethod } from '../calculation/panel-properties.js';

function runShearTest() {
    console.log("Menyiapkan Data Panel CLT 5 Lapis (MGP10) untuk Shear Analogy...\n");

    const mgp10 = MaterialGrade.getStandardGrades("MGP10");
    const panel = new CLTLayupType();

    panel.addLayer(new CLTLayerType(mgp10, 35, 0));
    panel.addLayer(new CLTLayerType(mgp10, 35, 90));
    panel.addLayer(new CLTLayerType(mgp10, 35, 0));
    panel.addLayer(new CLTLayerType(mgp10, 35, 90));
    panel.addLayer(new CLTLayerType(mgp10, 35, 0));

    const calculator = new ShearAnalogyMethod();
    const result = calculator.calculate(panel);

    console.log("=== HASIL KALKULASI SHEAR ANALOGY ===");
    console.log(`Garis Netral (y_NA): ${result.globalNeutralAxis.toFixed(2)} mm`);
    console.log(`Pelat A (Kekakuan Murni) : ${result.pelatA.toLocaleString('en-US', { maximumFractionDigits: 2 })} N.mm²/m`);
    console.log(`Pelat B (Efek Tuas)      : ${result.pelatB.toLocaleString('en-US', { maximumFractionDigits: 2 })} N.mm²/m`);
    console.log(`TOTAL EI_eff             : ${result.effectiveFlexuralStiffness.toLocaleString('en-US', { maximumFractionDigits: 2 })} N.mm²/m\n`);
}

runShearTest();