"""Regression tests for resource URLs in generated dataset front matter."""

import unittest

import pandas as pd

from .generate_content import render_dataset, render_download_url


class DownloadURLTest(unittest.TestCase):
    def test_url_with_spaces_preserves_colons(self):
        url = (
            "https://data.usgs.gov/datacatalog/data "
            "USGS:6769c4a7d34e8399fbb80311"
        )
        self.assertEqual(render_download_url(url), f'"{url}"')

    def test_download_urls(self):
        row = pd.Series(
            {
                "dataset": "Example: data",
                "dataset_id": 1,
                "organization": "Unknown",
                "categories": "[]",
                "agency": "",
                "websites": "",
                "url": (
                    "https://data.usgs.gov/datacatalog/data/"
                    "USGS:6769c4a7d34e8399fbb80311"
                ),
                "notes": "",
                "last_modified": "",
                "dataset_source_status": "",
            }
        )
        # DOI identifiers and percent-encoded path fragments.
        # cspell:ignore NLIFTL FDVN FTQG
        dataverse = "https://dataverse.harvard.edu/dataset.xhtml?persistentId="
        urls = [
            dataverse + "doi:10.7910/DVN/NLIFTL",
            dataverse + "doi%3A10.7910%2FDVN%2FTQG6RR&version=1.0",
            "https://doi.org/10.7910/DVN/PNWDRB",
            "https://example.org/view?path=/project/fcr:versions/V1",
            "",
        ]
        backups = pd.DataFrame(
            {
                "dataset": row["dataset"],
                "dataset_id": 1,
                "download_location": urls + ["https://example.org/end:"],
                "metadata_available": "No",
                "file_type": "",
                "status": "",
                "size": "",
                "download_date": "",
                "maintainer": "",
                "notes": "",
            }
        )
        result = render_dataset(row, backups, pd.DataFrame())
        self.assertIn("\ntitle: Example data\n", result)
        self.assertIn(
            "\ndata_source: "
            "https://data.usgs.gov/datacatalog/data/USGS:6769c4a7d34e8399fbb80311\n",
            result,
        )
        for url in urls + ['"https://example.org/end:"']:
            with self.subTest(url=url):
                self.assertIn(f"\n    url: {url}\n", result)
