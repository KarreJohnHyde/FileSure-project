import { describe, expect, it } from 'vitest'
import { editDistance, prefixDistance } from '../src/search/editDistance'
import { toWords } from '../src/search/normalize'

describe('toWords', () => {
  it.each([
    ['Manthan Logistics Pvt. Ltd.', ['manthan', 'logistics', 'private', 'limited']],
    ['MANTHAN LOGISTICS (P) LTD', ['manthan', 'logistics', 'private', 'limited']],
    ['manthan-logistics', ['manthan', 'logistics']],
    ['  Manthan   Logistics  ', ['manthan', 'logistics']],
    ['M/s. Manthan Logistics', ['manthan', 'logistics']],
    ['Girnar Infra (India) Limited', ['girnar', 'infra', 'india', 'limited']],
    ['Mánthan Lógistics', ['manthan', 'logistics']],
    ['The Manthan Logistics Co.', ['manthan', 'logistics']],
    ['!!! ???', []],
    ['मंथन', []],
  ])('%s', (input, expected) => {
    expect(toWords(input)).toEqual(expected)
  })
})

describe('editDistance', () => {
  it.each([
    ['manthan', 'manthan', 0],
    ['manthn', 'manthan', 1], // missing letter
    ['mannthan', 'manthan', 1], // extra letter
    ['mamthan', 'manthan', 1], // wrong letter
    ['mantahn', 'manthan', 1], // swapped neighbours count once
    ['', 'agro', 4],
    ['agro', '', 4],
  ])('%s / %s = %i', (a, b, expected) => {
    expect(editDistance(a, b)).toBe(expected)
  })

  it('compares an unfinished word with the start of a longer one', () => {
    expect(prefixDistance('vasndh', 'vasundhra')).toBe(1)
    expect(prefixDistance('logis', 'logistics')).toBe(0)
  })
})
