window.BENCHMARK_DATA = {
  "lastUpdate": 1796205467485,
  "repoUrl": "https://github.com/comunica/big-collections",
  "entries": {
    "Benchmarks": [
      {
        "commit": {
          "author": {
            "email": "35114273+jitsedesmet@users.noreply.github.com",
            "name": "Jitse De Smet",
            "username": "jitsedesmet"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b9ded959b667591eec4993c01865542e1637e3f1",
          "message": "Chart the benchmarks of main on GitHub Pages (#8)\n\n* Chart the benchmarks of main on GitHub Pages\n\nEach push to main runs the benchmarks twice and stores the fastest time and\nthe average time relative to native of each benchmark on the gh-pages branch,\nthrough github-action-benchmark, which charts them and comments the results on\nthe commit. The pull request comparison and the README link to these charts.\nThe parsing of benchmark reports moved to a module both scripts share.\n\n* Simplify the benchmark history\n\nThe comparison links to the history through a constant rather than an argument\nbuilt in the workflow, only its CLI tolerates a missing reports directory, both\nscripts share how they format the margin of error, and the workflow sets the\nNode.js version once.\n\n* Store the benchmark history only from the upstream repository\n\nForks have no gh-pages branch to store it in. The comment on the concurrency\nof the job now says that a newer pending run replaces an older one.\n\n* Show the CI status of main in the README badge\n\nThe legacy badge showed the latest run of any branch, so a failing pull\nrequest turned it red. It now links to the runs of the workflow on main.",
          "timestamp": "2026-12-02T10:51:59+01:00",
          "tree_id": "298373b3f448e7aa80f741bc938287f02019d63d",
          "url": "https://github.com/comunica/big-collections/commit/b9ded959b667591eec4993c01865542e1637e3f1"
        },
        "date": 1796205466898,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "1k keys, looked up 100 times > set > native Set",
            "value": 0.919,
            "range": "±0.5%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet",
            "value": 1.083,
            "range": "±0.9%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet relative to native",
            "value": 1.174,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet over four chunks",
            "value": 2.757,
            "range": "±0.6%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet over four chunks relative to native",
            "value": 3.076,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > map > native Map",
            "value": 1.05,
            "range": "±0.6%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap",
            "value": 1.201,
            "range": "±0.4%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap relative to native",
            "value": 1.15,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap over four chunks",
            "value": 3.059,
            "range": "±1.3%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap over four chunks relative to native",
            "value": 2.897,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord",
            "value": 1.517,
            "range": "±0.7%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord relative to native",
            "value": 0.714,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > record > plain object",
            "value": 2.04,
            "range": "±0.7%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord over four chunks",
            "value": 4.284,
            "range": "±1.0%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord over four chunks relative to native",
            "value": 2.014,
            "unit": "× native"
          },
          {
            "name": "100k keys > set > BigSet",
            "value": 50.337,
            "range": "±8.3%",
            "unit": "ms"
          },
          {
            "name": "100k keys > set > BigSet relative to native",
            "value": 0.987,
            "unit": "× native"
          },
          {
            "name": "100k keys > set > native Set",
            "value": 50.376,
            "range": "±6.2%",
            "unit": "ms"
          },
          {
            "name": "100k keys > set > BigSet over four chunks",
            "value": 61.375,
            "range": "±12.2%",
            "unit": "ms"
          },
          {
            "name": "100k keys > set > BigSet over four chunks relative to native",
            "value": 1.229,
            "unit": "× native"
          },
          {
            "name": "100k keys > map > BigMap",
            "value": 49.959,
            "range": "±4.2%",
            "unit": "ms"
          },
          {
            "name": "100k keys > map > BigMap relative to native",
            "value": 0.823,
            "unit": "× native"
          },
          {
            "name": "100k keys > map > BigMap over four chunks",
            "value": 59.055,
            "range": "±4.7%",
            "unit": "ms"
          },
          {
            "name": "100k keys > map > BigMap over four chunks relative to native",
            "value": 0.992,
            "unit": "× native"
          },
          {
            "name": "100k keys > map > native Map",
            "value": 58.03,
            "range": "±6.1%",
            "unit": "ms"
          },
          {
            "name": "100k keys > record > BigRecord over four chunks",
            "value": 60.296,
            "range": "±4.9%",
            "unit": "ms"
          },
          {
            "name": "100k keys > record > BigRecord over four chunks relative to native",
            "value": 0.791,
            "unit": "× native"
          },
          {
            "name": "100k keys > record > BigRecord",
            "value": 50.826,
            "range": "±4.1%",
            "unit": "ms"
          },
          {
            "name": "100k keys > record > BigRecord relative to native",
            "value": 0.748,
            "unit": "× native"
          },
          {
            "name": "100k keys > record > plain object",
            "value": 71.671,
            "range": "±12.8%",
            "unit": "ms"
          },
          {
            "name": "1M keys > set > native Set",
            "value": 1309.108,
            "range": "±11.7%",
            "unit": "ms"
          },
          {
            "name": "1M keys > set > BigSet",
            "value": 1338.049,
            "range": "±10.5%",
            "unit": "ms"
          },
          {
            "name": "1M keys > set > BigSet relative to native",
            "value": 0.966,
            "unit": "× native"
          },
          {
            "name": "1M keys > set > BigSet over four chunks",
            "value": 1398.647,
            "range": "±7.2%",
            "unit": "ms"
          },
          {
            "name": "1M keys > set > BigSet over four chunks relative to native",
            "value": 1.079,
            "unit": "× native"
          },
          {
            "name": "1M keys > map > BigMap",
            "value": 1483.325,
            "range": "±6.5%",
            "unit": "ms"
          },
          {
            "name": "1M keys > map > BigMap relative to native",
            "value": 0.92,
            "unit": "× native"
          },
          {
            "name": "1M keys > map > native Map",
            "value": 1585.784,
            "range": "±7.4%",
            "unit": "ms"
          },
          {
            "name": "1M keys > map > BigMap over four chunks",
            "value": 1622.095,
            "range": "±2.9%",
            "unit": "ms"
          },
          {
            "name": "1M keys > map > BigMap over four chunks relative to native",
            "value": 1.069,
            "unit": "× native"
          },
          {
            "name": "1M keys > record > BigRecord",
            "value": 1317.531,
            "range": "±8.3%",
            "unit": "ms"
          },
          {
            "name": "1M keys > record > BigRecord relative to native",
            "value": 0.987,
            "unit": "× native"
          },
          {
            "name": "1M keys > record > plain object",
            "value": 1294.158,
            "range": "±2.7%",
            "unit": "ms"
          },
          {
            "name": "1M keys > record > BigRecord over four chunks",
            "value": 1668.785,
            "range": "±4.3%",
            "unit": "ms"
          },
          {
            "name": "1M keys > record > BigRecord over four chunks relative to native",
            "value": 1.245,
            "unit": "× native"
          }
        ]
      }
    ]
  }
}