import { MaterialGrade } from '../type/material-grade-type.js';
import { CLTLayerType } from '../type/clt-layer-type.js';
import { CLTLayupType } from '../type/clt-layup-type.js';
import { GammaMethod } from '../calculation/panel-properties.js';

function runTest() {
    console.log("Menyiapkan Data Panel CLT 5 Lapis (MGP10)...");

    const mgp10 = MaterialGrade.getStandardGrades("MGP10");

    const panel = new CLTLayupType();

    // Tambahkan 5 layer dengan tebal masing-masing 35mm (Cross-Laminated)
    panel.addLayer(new CLTLayerType(mgp10, 35, 0));  // Layer 1 (Atas)
    panel.addLayer(new CLTLayerType(mgp10, 35, 90)); // Layer 2 (Transversal)
    panel.addLayer(new CLTLayerType(mgp10, 35, 0));  // Layer 3 (Inti)
    panel.addLayer(new CLTLayerType(mgp10, 35, 90)); // Layer 4 (Transversal)
    panel.addLayer(new CLTLayerType(mgp10, 35, 0));  // Layer 5 (Bawah)

    console.log("Total Ketebalan Panel:", panel.getTotalThickness(), "mm\n");

    const calculator = new GammaMethod();
    const result = calculator.calculate(panel, 5000); // Lref = 5000 mm

    console.log("=== HASIL KALKULASI METODE GAMMA ===");
    console.log(`Garis Netral (y_NA): ${result.globalNeutralAxis.toFixed(2)} mm`);
    console.log(`Effective Flexural Stiffness (EI_eff): ${result.effectiveFlexuralStiffness.toLocaleString('en-US', { maximumFractionDigits: 2 })} N.mm²/m\n`);

    // 5. Cetak Detail per Layer (Opsional, untuk mencocokkan dengan baris 71-76 di Excel)
    console.log("--- Detail per Layer ---");
    result.layers.forEach((lp, index) => {
        console.log(`Layer ${index + 1} (${lp.layer.angle}°):`);
        console.log(`  yCenter (Titik Tengah) : ${lp.yCenter} mm`);
        console.log(`  Gamma (γ)              : ${lp.gamma.toFixed(6)}`);
        console.log(`  a_i (Jarak ke Poros)   : ${lp.a_i.toFixed(4)} mm`);
        console.log(`  EI Kontribusi Layer    : ${lp.layer_EI.toLocaleString('en-US', { maximumFractionDigits: 2 })} N.mm²/m`);
        console.log("----------------------------------");
    });
}

runTest();