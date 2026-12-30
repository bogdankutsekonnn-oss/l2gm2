export function rewards(w,q) {
 const result=[]
 if(q.exp)result.push({icon:'etc_exp_point_i00',name:w.t('Опыт','Experience'),amount:w.fmt(q.exp)+' EXP',type:'xp'})
 if(q.sp)result.push({icon:'etc_sp_point_i00',name:w.t('Очки умений','Skill points'),amount:w.fmt(q.sp)+' SP',type:'sp'})
 for(const [id,n] of q.rewards||[]){
  const e=w.db.items[id]
  if(!e)continue
  let amount=n==null?'':typeof n==='number'?w.fmt(n):String(n)
  if(w.en&&/[а-яё]/i.test(amount))amount=amount.replace(/от\s+/ig,'from ').replace(/до\s+/ig,'up to ').replace(/[а-яё]+/ig,'').trim()
  result.push({item:e,icon:e.icon,name:w.name(e),amount,type:e.code==='adena'?'adena':'item'})
 }
 if(!result.length&&q.id===350)for(const color of ['red','green','blue']){
  const e=w.db.byCode[color+'_soul_crystal_0']
  if(e)result.push({item:e,name:w.name(e),icon:e.icon,amount:'1',type:'item'})
 }
 if(!result.length&&['1','2','3'].includes(q.kind)){
  for(const c of w.db.lists.classes.filter(c=>c.quests?.includes(q.id))){
   result.push({item:c,name:w.t('Для смены профессии на ','For the class transfer to ')+c.en,icon:c.icon,amount:'',type:'class'})
  }
 }
 return result
}
const limits={134:41,135:41,137:41,138:42,139:43,140:43,141:43,142:44,143:44,183:46,184:46,185:46,186:47,187:47,188:47,189:48,190:48,191:48}
export function cap(w,q){
 const max=limits[q.id]
 return max&&q.exp?w.t('Ниже '+max+'-го уровня','Below level '+max):''
}
const conditions={
 2:['Результат зависит от вашего ответа.','Your answer determines which reward you receive.'],
 25:['У Лидии можно получить серьгу и два кольца, у Хардина серьгу и ожерелье.','Lidia gives you an earring and two rings. Hardin offers an earring and a necklace.'],
 32:['Выберите один из трёх аксессуаров.','Choose one of three accessories.'],
 38:['Сумма аден зависит от случайного предмета.','The amount of Adena depends on the item you roll.'],
 102:['Состав награды зависит от класса.','Rewards depend on your class.'],
 105:['Тип оружия зависит от класса.','The weapon you receive depends on your class.'],
 167:['Указана общая сумма за оба письма.','The amount covers both letters.'],
 171:['Суммарная награда за трофеи и доклад.','Includes both the trophies and the report.'],
 271:['Вы получите один из двух вариантов.','You receive one of two rewards.'],
 291:['Вы получите одну из четырёх реликвий.','You receive one of four relics.'],
 294:['Кольцо дают за первую сдачу, далее платят аденами.','The first turn-in earns a ring. Further turn-ins pay Adena.'],
 326:['Знак Чёрного Льва дают за 100 трофеев.','Turn in 100 trophies for the Mark of the Black Lion.'],
 330:['Сумма аден случайная. Можно также получить рецепт.','The amount of Adena varies. You may also receive a recipe.'],
 348:['Для входа к Баюму нужна Окровавленная Ткань. Остальные награды зависят от выбранного пути.','You need Blooded Fabric to enter Baium’s chamber. Other rewards depend on your route.'],
 350:['Выберите начальный кристалл. Его можно усилить в бою.','Choose a starting crystal and level it in combat.'],
 356:['Опыт и SP указаны за две партии спор. Вместо них можно взять случайную сумму аден.','EXP and SP are for two batches of spores. You can take a random amount of Adena instead.'],
 367:['Заряженная лампа даёт случайную краску.','A charged lamp yields a random dye.'],
 369:['Первый заказ приносит 12 500 аден, второй ещё 63 500.','The first order pays 12,500 Adena and the second pays another 63,500.'],
 379:['Вы получите один из трёх сортов вина.','You receive one of three wines.'],
 380:['В награду дают десерт или рецепт.','You receive a dessert or a recipe.'],
 383:['За карту платят 1 000 аден. В сундуке случайный предмет.','Sell the map for 1,000 Adena or open the chest for a random item.'],
 421:['Вид горна зависит от вашего дракончика.','The horn depends on your hatchling type.'],
 660:['Свитки выдают за целую партию. Их количество зависит от размера партии.','You receive scrolls for a full batch. The quantity depends on its size.'],
 663:['Чем больше побед подряд, тем выше награда. Проигрыш прерывает серию.','A longer winning streak increases the reward. A loss ends the streak.']
}
conditions[295]=conditions[294]
for(const id of [258,264,299,300])conditions[id]=['Вы получите один случайный вариант из списка.','You receive one random reward from the list.']
export function condition(w,q){
 if(conditions[q.id]&&q.steps)return w.text(conditions[q.id])
 if(q.rewards.length>6)return w.t('Итоговая награда зависит от условий прохождения.','The final reward depends on how you complete the quest.')
 return ''
}
