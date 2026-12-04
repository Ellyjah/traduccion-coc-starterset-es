const MODULE_ID = 'traduccion-coc-starterset-es';
const PREMIUM = 'cha-coc-fvtt-en-starterset';

/**
 * Protección del premium: Babele traduce todo lo que se lee de sus compendios. Si alguien guarda esos
 * documentos (por ejemplo, la migración de CoC7 al instalar o actualizar módulos), el texto traducido se
 * escribiría en el premium. Mientras Babele lo esté traduciendo, se cancela cualquier escritura en él.
 * En inglés no se bloquea nada.
 */
let avisado = false;
function protegerPremium(doc) {
    const pack = doc?.pack;
    if (!pack?.startsWith(`${PREMIUM}.`) || !game.babele?.translatedCompendiumFor?.(pack)) return true;
    console.warn(`${MODULE_ID} | escritura bloqueada en ${pack} (${doc.documentName} ${doc.id}): el compendio se está mostrando traducido`);
    if (!avisado) {
        avisado = true;
        ui.notifications?.warn(`Traducción CoC: se ha bloqueado una escritura en el compendio premium «${game.packs.get(pack)?.metadata?.label ?? pack}» porque se está mostrando traducido. Para modificarlo, o para aceptar la migración de CoC7, pon Foundry en inglés.`, { permanent: true });
    }
    return false;
}
for (const tipo of ['Actor', 'Item', 'ActiveEffect', 'RollTable', 'Macro', 'Scene']) {
    Hooks.on(`preUpdate${tipo}`, protegerPremium);
}

Hooks.once('babele.init', (babele) => {
    babele.register({
        module: MODULE_ID,
        lang: 'es',
        dir: 'compendium/es'
    });

    /**
     * Trasfondo de los investigadores (system.biography de CoC7: lista de secciones {title, value}).
     * La traducción es una lista con el mismo orden; lo que falte se deja como está.
     * Sin traducción devuelve undefined para que Babele no toque el campo: el mapeo es global y en
     * otros actores (criaturas del core) system.biography guarda personalDescription, ya traducido.
     */
    babele.registerConverter('biografia', (secciones, traduccion) => {
        if (!Array.isArray(secciones) || !Array.isArray(traduccion)) return undefined;
        return secciones.map((s, i) => ({ ...s, ...(traduccion[i] ?? {}) }));
    });
});
