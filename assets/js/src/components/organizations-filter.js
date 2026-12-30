import $ from 'jquery'
import { chain, pick, omit, filter, defaults } from 'lodash'

import TmplListGroupItem from '../templates/list-group-item'
import { setContent, slugify, createDatasetFilters, createDatasetSearchFilter, collapseListGroup } from '../util'

export default class {
  constructor (opts) {
    const render = (query = '') => {
      const organizations = this._organizationsWithCount(opts.datasets, opts.params, query)
      const organizationsMarkup = organizations.map(TmplListGroupItem)
      setContent(opts.el, organizationsMarkup)
      collapseListGroup(opts.el)
    }

    $(document).on('dataset-search', (event, query) => render(query))
    render()
  }

  _organizationsWithCount (datasets, params, query) {
    const searchFilter = createDatasetSearchFilter(query)
    return chain(datasets)
      .groupBy('organization')
      .map(function (datasetsInOrg, organization) {
        const filters = createDatasetFilters(pick(params, ['category', 'status']))
        const filteredDatasets = filter(datasetsInOrg, (dataset) => filters(dataset) && searchFilter(dataset))
        const orgSlug = slugify(organization)
        const selected = params.organization && params.organization === orgSlug
        const itemParams = selected ? omit(params, 'organization') : defaults({ organization: orgSlug }, params)
        return {
          title: organization,
          url: '?' + $.param(itemParams),
          count: filteredDatasets.length,
          unfilteredCount: datasetsInOrg.length,
          selected
        }
      })
      .filter(({ count, selected }) => !query || count > 0 || selected)
      .orderBy(query ? 'count' : 'unfilteredCount', 'desc')
      .value()
  }
}
