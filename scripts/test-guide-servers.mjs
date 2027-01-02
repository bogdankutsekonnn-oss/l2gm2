import test from 'node:test'
import assert from 'node:assert/strict'
import { guideServers, hasGuideServers } from '../utils/guideServers.js'

const now = Date.parse('2027-01-01T21:00:00Z')
const make = (name, day, extra = {}) => ({
  name, url:'https://example.com', rate:1, chronicle:'Interlude',
  startDate: '2027-01-' + day, ...extra
})
const names = rows => rows.map(x => x.server.name)
test('only approved guides in either locale', () => {
  const slug = 'kvest-na-sab-klass-lineage-2-interlude'
  const chronicles = ['interlude']
  assert.ok(hasGuideServers({slug, chronicles}))
  assert.ok(hasGuideServers({slug:'english', translationKey:slug, chronicles}))
  assert.ok(!hasGuideServers({slug:'other', chronicles}))
  assert.ok(!hasGuideServers({slug, chronicles:['high-five']}))
})
test('S before A before basic in both groups; expired placements lose priority', () => {
  const rows = ['01','02'].flatMap(day => [
    make('base'+day,day),
    make('old'+day,day,{cardType:'premium',expiresAt:'2027-01-01'}),
    make('A'+day,day,{cardType:'vip'}),
    make('S'+day,day,{cardType:'premium',expiresAt:'2027-01-02'})
  ])
  const {upcoming,opened}=guideServers(rows,now)
  assert.deepEqual(names(upcoming),['S02','A02'])
  assert.deepEqual(names(opened),['S01','A01'])
})
test('Moscow day boundary, dates, duplicates, rates and GvE filtering', () => {
  const rows = [
    make('later','08'),make('early','02',{rate:50,chronicle:'Interlude+'}),
    make('wrong','02',{chronicle:'High Five'}),make(' EARLY ','01'),
    make('too high','02',{rate:51}),make('unknown','02',{rate:null}),
    make('GvE','02',{category:'GvE',cardType:'premium'}),make('yesterday','01'),
    make('prior','01',{startDate:'2026-12-30'})
  ]
  const {upcoming,opened}=guideServers(rows,now)
  assert.deepEqual(names(upcoming),['early','later'])
  assert.deepEqual(names(opened),['yesterday','prior'])
  assert.equal(guideServers([rows[1]],now+86400000).upcoming.length,0)
})
