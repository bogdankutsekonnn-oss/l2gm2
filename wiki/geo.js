import {worldPoints} from './points.js'
export function point(p){
 return p&&Object.hasOwn(worldPoints,p.id)?worldPoints[p.id]:null
}
export function canPlot(p){return !!point(p)}
export const portals={baium:348,antaras:337,valakas:618}
export const famous=['tower-of-insolence','antharas-lair','lair-of-valakas','ant-nest','devils-isle','cruma-tower','sea-of-spores','primeval-isle','forge-of-the-gods','keucereus-alliance-base']
