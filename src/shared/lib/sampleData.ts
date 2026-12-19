import type { Player, CountryCode } from '@/entities/player/model/types'
import { createId } from './id'

const FIRST_NAMES = [
  'Нурбек', 'Даврон', 'Сардор', 'Жасур', 'Бекзод', 'Фаррух', "Улуғбек", 'Отабек',
  'Шерзод', 'Азиз', 'Жахонгир', 'Достон', 'Шохрух', 'Акмал', 'Равшан', 'Ислом',
  'Диёр', 'Санжар', 'Бобур', 'Хуршид',
]
const LAST_NAMES = [
  'Юсупов', 'Каримов', 'Турсунов', 'Рахимов', 'Абдуллаев', 'Назаров', 'Эргашев',
  'Холматов', 'Саидов', 'Мирзаев', 'Қодиров', 'Исмоилов', 'Бекмуродов', 'Сатторов',
]

const COUNTRIES: CountryCode[] = ['uz', 'ru', 'en']

export function samplePlayers(count: number): Player[] {
  const list: Player[] = []
  for (let i = 0; i < count; i++) {
    const first = FIRST_NAMES[i % FIRST_NAMES.length]
    const last = LAST_NAMES[Math.floor(i / FIRST_NAMES.length + i) % LAST_NAMES.length]
    list.push({
      id: createId('pl'),
      name: `${first} ${last}`,
      country: COUNTRIES[i % COUNTRIES.length],
      rating: 900 + Math.floor(Math.random() * 400),
    })
  }
  return list
}
