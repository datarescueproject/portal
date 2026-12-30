import $ from 'jquery'
import { chain, defaults, filter, omit, pick } from 'lodash'

import TmplListGroupItem from '../templates/list-group-item'
import { setContent, slugify, createDatasetFilters, createDatasetSearchFilter } from '../util'

const STATUS_LABELS = {
  removed: 'Removed',
  modified: 'Modified',
  reinstated: 'Reinstated',
  restricted: 'Restricted',
  discontinued: 'Discontinued',
  'tool-removed': 'Tool Removed'
}

export default class {
  constructor (opts) {
    const render = (query = '') => {
      const filters = createDatasetFilters(pick(opts.params, ['organization', 'category']))
      const searchFilter = createDatasetSearchFilter(query)
      const matchingDatasets = filter(opts.datasets, (dataset) => filters(dataset) && searchFilter(dataset))
      const statuses = chain(matchingDatasets)
        .flatMap((dataset) => (dataset.dataset_source_status || '').split(','))
        .map((status) => slugify(status))
        .filter((status) => STATUS_LABELS[status])
        .countBy()
        .map((count, status) => {
          const selected = opts.params.status === status
          const params = selected ? omit(opts.params, 'status') : defaults({ status }, opts.params)
          return { title: STATUS_LABELS[status], url: '?' + $.param(params), count, selected }
        })
        .orderBy('title')
        .value()

      setContent(opts.el, statuses.map(TmplListGroupItem))
    }

    $(document).on('dataset-search', (event, query) => render(query))
    render()
  }
}
