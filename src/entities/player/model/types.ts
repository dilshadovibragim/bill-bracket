export type CountryCode = 'uz' | 'ru' | 'en'

export interface Player {
  id: string
  name: string
  country: CountryCode
  club?: string
  rating?: number
}
