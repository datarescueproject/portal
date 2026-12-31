import $ from 'jquery'
import { chain, pick, omit, filter, defaults } from 'lodash'

import TmplListGroupItem from '../templates/list-group-item'
import { setContent, slugify, createDatasetFilters, createDatasetSearchFilter, collapseListGroup } from '../util'

export default class {
  constructor (opts) {
    const render = (query = '') => {
      const categories = this._categoriesWithCount(opts.datasets, opts.params, query)
      const categoriesMarkup = categories.map(TmplListGroupItem)
      setContent(opts.el, categoriesMarkup)
      collapseListGroup(opts.el)
    }

    $(document).on('dataset-search', (event, query) => render(query))
    render()
  }

  // Given an array of datasets, returns an array of their categories with counts
  _categoriesWithCount (datasets, params, query) {
    const searchFilter = createDatasetSearchFilter(query)
    return chain(datasets)
      .filter('category')
      .flatMap(function (value, index, collection) {
        // Explode objects where category is an array into one object per category
        if (typeof value.category === 'string') return value
        const duplicates = []
        value.category.forEach(function (category) {
          duplicates.push(defaults({ category }, value))
        })
        return duplicates
      })
      .groupBy('category')
      .map(function (datasetsInCat, category) {
        const filters = createDatasetFilters(pick(params, ['organization', 'status']))
        const filteredDatasets = filter(datasetsInCat, (dataset) => filters(dataset) && searchFilter(dataset))
        const categorySlug = slugify(category)
        const selected = params.category && params.category === categorySlug
        const itemParams = selected ? omit(params, 'category') : defaults({ category: categorySlug }, params)
        return {
          title: category,
          url: '?' + $.param(itemParams),
          count: filteredDatasets.length,
          unfilteredCount: datasetsInCat.length,
          selected
        }
      })
      .filter(({ count, selected }) => !query || count > 0 || selected)
      .orderBy(query ? 'count' : 'unfilteredCount', 'desc')
      .value()
  }
}
