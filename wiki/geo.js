import {worldPoints} from './points.js'
const pointAliases={
 'freyas-garden':'ice-queens-castle',
 'valakas-lair':'lair-of-valakas',
 'the-ant-nest':'ant-nest',
 'the-giants-cave':'giants-cave',
 'the-pagan-temple':'pagan-temple',
 'the-last-imperial-tomb':'imperial-tomb',
 'crystal-caverns':'isle-of-prayer',
 'seed-of-infinity':'seed-of-immortality',
 'seed-of-annihilation':'keucereus-alliance-base',
 'rune-township':'rune-castle-town',
 'the-enchanted-valley':'enchanted-valley',
 'execution-grounds':'execution-ground',
 'partisans-hideaway':'partisan-hideaway',
 'hunters-village':'hunter-village',
 'devastated-castle':'devasted-castle',
 'langk-lizardmen-dwellings':'langk-lizardman-barracks',
 'maille-lizardmen-barracks':'maille-barracks',
 'stakato-nest':'swamp-of-screams',
 'antharas-nest':'antharas-lair',
}
export function point(p){
 if(!p)return null
 const key=Object.hasOwn(worldPoints,p.id)?p.id:pointAliases[p.id]
 return key?worldPoints[key]:null
}
export function canPlot(p){return !!point(p)}
export const portals={baium:348,antaras:337,valakas:618}
export const famous=['tower-of-insolence','antharas-lair','lair-of-valakas','ant-nest','devils-isle','cruma-tower','sea-of-spores','primeval-isle','forge-of-the-gods','keucereus-alliance-base']
