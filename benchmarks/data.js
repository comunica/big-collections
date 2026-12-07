window.BENCHMARK_DATA = {
  "lastUpdate": 1796648435952,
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
      },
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
          "id": "a4dceb9f2c6d4e229863fbf191299507c1e46451",
          "message": "Support deletions, iteration, and the other methods of native collections (#9)\n\n* Support deletions, iteration, and the other methods of native collections\n\nA deleted entry may keep its room in a native collection: a native Set or Map\nat its maximum size in V8 throws on a next entry until more than half of its\nentries are deleted. So each chunk takes as many insertions as its maximum\nsize, and room is reclaimed by removing empty chunks and merging sparse\nneighbors into a new chunk.\n\nChunks remain in insertion order, and a chunk is not merged while an iteration\nis within it, so collections can be changed while iterating as native ones.\n\n* Document the performance of deletions and iteration\n\n* Shorten the documentation of methods, iteration, and deletions\n\n* Share the methods that are not on the hot path between the collections\n\nIteration moves to ChunkedCollection, and BigMap and BigRecord share ChunkedMap.\nThe list of chunks changes in one place, which keeps the first chunk and the\ncapacity of the last chunk in tune, and deletions are accounted for in one hook.\nThe methods of BigSet that combine sets copy chunk by chunk, and iterate per\nchunk instead of through the public iterator.\n\n* Follow the successors of removed chunks without recursion\n\nAn iteration that stays paused while thousands of chunks are removed\nhas a long chain of successors, which overflowed the stack.\n\n* Update the measured times of iterating and deleting\n\n* Return the collection from add and set, as native collections do\n\n* Style\n\n* Create the sets of the BigSet tests before each test\n\n* Disable the forEach lint rule per test file, and check for a new last chunk directly\n\n* State that chunks that replace others are new\n\n* Let the chunk tests start from one layout and check the keys of the chunks\n\n* Remove tests that check what other tests already check\n\nA test is removed or merged into another when another test states the same\nbehavior and the remaining tests still catch every mutant that it catches.\nA Stryker run with per-test coverage over the unit tests confirms this: the\nremaining tests kill the same mutants, except a rejected chunk size of 1, which\nthe random tests still catch.\n\nThe two tests per collection that fill a native chunk to its maximum size are\nmerged into one, which saves about six seconds each.\n\n* Catch the mutants that the tests missed, and locate random failures\n\n- Check that getOrInsertComputed does not call its function for present keys.\n- Check the order of an intersection with a set of the same size.\n- Check the maximum chunk size of an intersection, which is built anew.\n- Name the seed and step of a failing random run, so it can be reproduced.\n- Check after every random step that no chunks can be merged, except those\n  that an iteration is within. This was only checked while no iteration was\n  open and none had been abandoned, which was about one step in six.\n- Keep the state of the random generator within 32 bits, as mulberry32 does.\n\n* Write the chunk and set tests as tables, which restores the removed cases\n\nMost chunk tests start from one layout, insert and delete keys, and expect the\nchunks; most iteration tests change the collection when the iteration reaches a\nkey. As rows of a table, each takes a line, so the cases that the previous\ncommits removed are back, along with -1 as a rejected chunk size. Each row also\nchecks the iteration order, the size, and which keys are present, which adds a\nrow that keeps the room of the last chunk when deleting from another one.\n\nThe set methods are a table as well, and the two tests that check that early\nstops close their iterations are one that reads the pin counts.\n\nEach random run is a test of its own, so a failure names its seed, instead of\nrewriting the error.\n\n* Limit the insertions into the chunks of BigRecord in the tests as well\n\nPlain objects have no maximum size, but BigRecord counts the insertions into\nits chunks with its own copy of the code of BigSet and BigMap. Without a limit,\nthe random runs did not notice when BigRecord put more keys in a chunk than\nits maximum size.\n\nThe limited Set, Map, and record chunks are one function that wraps the method\nthat inserts a key.\n\n* Let the collections implement the native Set and Map interfaces",
          "timestamp": "2026-12-03T14:37:05+01:00",
          "tree_id": "39d56920de0707f4ce765f0cda13cd4d82e99377",
          "url": "https://github.com/comunica/big-collections/commit/a4dceb9f2c6d4e229863fbf191299507c1e46451"
        },
        "date": 1796305492028,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "1k keys, looked up 100 times > set > native Set",
            "value": 1.785,
            "range": "±1.3%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet",
            "value": 1.982,
            "range": "±0.9%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet relative to native",
            "value": 1.104,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet over four chunks",
            "value": 9.022,
            "range": "±0.2%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet over four chunks relative to native",
            "value": 4.992,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > map > native Map",
            "value": 2.067,
            "range": "±0.9%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap",
            "value": 2.217,
            "range": "±0.9%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap relative to native",
            "value": 1.086,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap over four chunks",
            "value": 9.555,
            "range": "±0.2%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap over four chunks relative to native",
            "value": 4.595,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord",
            "value": 2.257,
            "range": "±0.5%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord relative to native",
            "value": 0.824,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > record > plain object",
            "value": 2.706,
            "range": "±0.5%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord over four chunks",
            "value": 10.608,
            "range": "±0.3%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord over four chunks relative to native",
            "value": 3.874,
            "unit": "× native"
          },
          {
            "name": "100k keys > set > BigSet",
            "value": 73.315,
            "range": "±0.9%",
            "unit": "ms"
          },
          {
            "name": "100k keys > set > BigSet relative to native",
            "value": 0.899,
            "unit": "× native"
          },
          {
            "name": "100k keys > set > native Set",
            "value": 82.239,
            "range": "±4.0%",
            "unit": "ms"
          },
          {
            "name": "100k keys > set > BigSet over four chunks",
            "value": 92.917,
            "range": "±1.1%",
            "unit": "ms"
          },
          {
            "name": "100k keys > set > BigSet over four chunks relative to native",
            "value": 1.127,
            "unit": "× native"
          },
          {
            "name": "100k keys > map > BigMap",
            "value": 81.6,
            "range": "±1.4%",
            "unit": "ms"
          },
          {
            "name": "100k keys > map > BigMap relative to native",
            "value": 0.902,
            "unit": "× native"
          },
          {
            "name": "100k keys > map > native Map",
            "value": 89.12,
            "range": "±4.0%",
            "unit": "ms"
          },
          {
            "name": "100k keys > map > BigMap over four chunks",
            "value": 100.578,
            "range": "±0.9%",
            "unit": "ms"
          },
          {
            "name": "100k keys > map > BigMap over four chunks relative to native",
            "value": 1.102,
            "unit": "× native"
          },
          {
            "name": "100k keys > record > BigRecord",
            "value": 86.426,
            "range": "±3.9%",
            "unit": "ms"
          },
          {
            "name": "100k keys > record > BigRecord relative to native",
            "value": 0.901,
            "unit": "× native"
          },
          {
            "name": "100k keys > record > plain object",
            "value": 96.587,
            "range": "±3.7%",
            "unit": "ms"
          },
          {
            "name": "100k keys > record > BigRecord over four chunks",
            "value": 105.818,
            "range": "±2.1%",
            "unit": "ms"
          },
          {
            "name": "100k keys > record > BigRecord over four chunks relative to native",
            "value": 1.102,
            "unit": "× native"
          },
          {
            "name": "1M keys > set > BigSet",
            "value": 1580.624,
            "range": "±2.1%",
            "unit": "ms"
          },
          {
            "name": "1M keys > set > BigSet relative to native",
            "value": 0.969,
            "unit": "× native"
          },
          {
            "name": "1M keys > set > native Set",
            "value": 1617.051,
            "range": "±5.0%",
            "unit": "ms"
          },
          {
            "name": "1M keys > set > BigSet over four chunks",
            "value": 1646.585,
            "range": "±5.0%",
            "unit": "ms"
          },
          {
            "name": "1M keys > set > BigSet over four chunks relative to native",
            "value": 1.024,
            "unit": "× native"
          },
          {
            "name": "1M keys > map > native Map",
            "value": 1565.917,
            "range": "±11.5%",
            "unit": "ms"
          },
          {
            "name": "1M keys > map > BigMap",
            "value": 1517.531,
            "range": "±2.5%",
            "unit": "ms"
          },
          {
            "name": "1M keys > map > BigMap relative to native",
            "value": 0.989,
            "unit": "× native"
          },
          {
            "name": "1M keys > map > BigMap over four chunks",
            "value": 1644.592,
            "range": "±6.1%",
            "unit": "ms"
          },
          {
            "name": "1M keys > map > BigMap over four chunks relative to native",
            "value": 1.08,
            "unit": "× native"
          },
          {
            "name": "1M keys > record > BigRecord",
            "value": 1377.831,
            "range": "±4.6%",
            "unit": "ms"
          },
          {
            "name": "1M keys > record > BigRecord relative to native",
            "value": 0.951,
            "unit": "× native"
          },
          {
            "name": "1M keys > record > plain object",
            "value": 1469.285,
            "range": "±4.3%",
            "unit": "ms"
          },
          {
            "name": "1M keys > record > BigRecord over four chunks",
            "value": 1752.026,
            "range": "±5.6%",
            "unit": "ms"
          },
          {
            "name": "1M keys > record > BigRecord over four chunks relative to native",
            "value": 1.228,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > set > BigSet",
            "value": 65.996,
            "range": "±1.7%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > set > BigSet relative to native",
            "value": 0.949,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > set > native Set",
            "value": 70.66,
            "range": "±3.1%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > set > BigSet over four chunks",
            "value": 68.442,
            "range": "±2.0%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > set > BigSet over four chunks relative to native",
            "value": 0.988,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > map > BigMap",
            "value": 69.07,
            "range": "±1.4%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > map > BigMap relative to native",
            "value": 0.91,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > map > BigMap over four chunks",
            "value": 69.371,
            "range": "±1.5%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > map > BigMap over four chunks relative to native",
            "value": 0.924,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > map > native Map",
            "value": 77.268,
            "range": "±4.4%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > record > BigRecord",
            "value": 97.948,
            "range": "±1.8%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > record > BigRecord relative to native",
            "value": 0.821,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > record > BigRecord over four chunks",
            "value": 100.551,
            "range": "±2.0%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > record > BigRecord over four chunks relative to native",
            "value": 0.86,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > record > plain object",
            "value": 120.866,
            "range": "±3.5%",
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jitse@reedonk8.be",
            "name": "Jitse De Smet",
            "username": "jitsedesmet"
          },
          "committer": {
            "email": "jitse@reedonk8.be",
            "name": "Jitse De Smet",
            "username": "jitsedesmet"
          },
          "distinct": true,
          "id": "3893126124428e28ba303ebf52499a7b27232b49",
          "message": "Bump to release version v1.0.0",
          "timestamp": "2026-12-03T14:46:29+01:00",
          "tree_id": "4da32bda1d4d2fe40b16e9fd55cc4535dfeb5a56",
          "url": "https://github.com/comunica/big-collections/commit/3893126124428e28ba303ebf52499a7b27232b49"
        },
        "date": 1796306056989,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "1k keys, looked up 100 times > set > native Set",
            "value": 1.219,
            "range": "±0.4%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet",
            "value": 1.465,
            "range": "±0.9%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet relative to native",
            "value": 1.204,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet over four chunks",
            "value": 3.778,
            "range": "±0.5%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet over four chunks relative to native",
            "value": 3.146,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > map > native Map",
            "value": 1.396,
            "range": "±1.3%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap",
            "value": 1.681,
            "range": "±0.8%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap relative to native",
            "value": 1.214,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap over four chunks",
            "value": 4.257,
            "range": "±1.5%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap over four chunks relative to native",
            "value": 3.042,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord",
            "value": 1.822,
            "range": "±0.3%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord relative to native",
            "value": 0.859,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > record > plain object",
            "value": 2.114,
            "range": "±0.7%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord over four chunks",
            "value": 5.133,
            "range": "±0.6%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord over four chunks relative to native",
            "value": 2.461,
            "unit": "× native"
          },
          {
            "name": "100k keys > set > BigSet",
            "value": 56.611,
            "range": "±1.0%",
            "unit": "ms"
          },
          {
            "name": "100k keys > set > BigSet relative to native",
            "value": 0.945,
            "unit": "× native"
          },
          {
            "name": "100k keys > set > native Set",
            "value": 59.834,
            "range": "±3.1%",
            "unit": "ms"
          },
          {
            "name": "100k keys > set > BigSet over four chunks",
            "value": 73.218,
            "range": "±0.6%",
            "unit": "ms"
          },
          {
            "name": "100k keys > set > BigSet over four chunks relative to native",
            "value": 1.227,
            "unit": "× native"
          },
          {
            "name": "100k keys > map > BigMap",
            "value": 60.041,
            "range": "±1.9%",
            "unit": "ms"
          },
          {
            "name": "100k keys > map > BigMap relative to native",
            "value": 0.932,
            "unit": "× native"
          },
          {
            "name": "100k keys > map > native Map",
            "value": 64.531,
            "range": "±3.5%",
            "unit": "ms"
          },
          {
            "name": "100k keys > map > BigMap over four chunks",
            "value": 76.043,
            "range": "±0.8%",
            "unit": "ms"
          },
          {
            "name": "100k keys > map > BigMap over four chunks relative to native",
            "value": 1.184,
            "unit": "× native"
          },
          {
            "name": "100k keys > record > BigRecord",
            "value": 62.203,
            "range": "±1.4%",
            "unit": "ms"
          },
          {
            "name": "100k keys > record > BigRecord relative to native",
            "value": 0.797,
            "unit": "× native"
          },
          {
            "name": "100k keys > record > BigRecord over four chunks",
            "value": 76.432,
            "range": "±1.2%",
            "unit": "ms"
          },
          {
            "name": "100k keys > record > BigRecord over four chunks relative to native",
            "value": 0.987,
            "unit": "× native"
          },
          {
            "name": "100k keys > record > plain object",
            "value": 77.71,
            "range": "±4.2%",
            "unit": "ms"
          },
          {
            "name": "1M keys > set > native Set",
            "value": 1375.838,
            "range": "±2.1%",
            "unit": "ms"
          },
          {
            "name": "1M keys > set > BigSet",
            "value": 1361.177,
            "range": "±1.9%",
            "unit": "ms"
          },
          {
            "name": "1M keys > set > BigSet relative to native",
            "value": 1.034,
            "unit": "× native"
          },
          {
            "name": "1M keys > set > BigSet over four chunks",
            "value": 1606.794,
            "range": "±2.1%",
            "unit": "ms"
          },
          {
            "name": "1M keys > set > BigSet over four chunks relative to native",
            "value": 1.141,
            "unit": "× native"
          },
          {
            "name": "1M keys > map > BigMap",
            "value": 1471.717,
            "range": "±1.5%",
            "unit": "ms"
          },
          {
            "name": "1M keys > map > BigMap relative to native",
            "value": 0.959,
            "unit": "× native"
          },
          {
            "name": "1M keys > map > native Map",
            "value": 1485.261,
            "range": "±3.2%",
            "unit": "ms"
          },
          {
            "name": "1M keys > map > BigMap over four chunks",
            "value": 1859.35,
            "range": "±1.5%",
            "unit": "ms"
          },
          {
            "name": "1M keys > map > BigMap over four chunks relative to native",
            "value": 1.198,
            "unit": "× native"
          },
          {
            "name": "1M keys > record > BigRecord",
            "value": 1306.647,
            "range": "±1.1%",
            "unit": "ms"
          },
          {
            "name": "1M keys > record > BigRecord relative to native",
            "value": 0.918,
            "unit": "× native"
          },
          {
            "name": "1M keys > record > plain object",
            "value": 1414.214,
            "range": "±2.3%",
            "unit": "ms"
          },
          {
            "name": "1M keys > record > BigRecord over four chunks",
            "value": 1754.746,
            "range": "±1.1%",
            "unit": "ms"
          },
          {
            "name": "1M keys > record > BigRecord over four chunks relative to native",
            "value": 1.233,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > set > BigSet",
            "value": 53.752,
            "range": "±1.4%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > set > BigSet relative to native",
            "value": 0.97,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > set > native Set",
            "value": 55.314,
            "range": "±3.1%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > set > BigSet over four chunks",
            "value": 57.192,
            "range": "±1.3%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > set > BigSet over four chunks relative to native",
            "value": 1.03,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > map > BigMap",
            "value": 57.244,
            "range": "±1.3%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > map > BigMap relative to native",
            "value": 0.924,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > map > BigMap over four chunks",
            "value": 59.488,
            "range": "±1.0%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > map > BigMap over four chunks relative to native",
            "value": 0.959,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > map > native Map",
            "value": 62.148,
            "range": "±6.2%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > record > BigRecord",
            "value": 86.237,
            "range": "±1.6%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > record > BigRecord relative to native",
            "value": 0.738,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > record > BigRecord over four chunks",
            "value": 88.276,
            "range": "±1.2%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > record > BigRecord over four chunks relative to native",
            "value": 0.751,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > record > plain object",
            "value": 116.333,
            "range": "±4.0%",
            "unit": "ms"
          }
        ]
      },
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
          "id": "37364845270e797c0c3869943221150b26c25217",
          "message": "Take initial entries in the constructors, as native collections do (#10)\n\n* Check the constructors against those of native collections\n\n`implements Set` and `implements Map` only check instances, so the\ncompiler did not notice that the constructors take a chunk size where\nnative ones take initial entries. Annotating the classes with native\nconstructor types makes it fail on this.\n\n* Take initial entries in the constructors, as native collections do\n\nThe constructors took the maximum chunk size as their first argument,\nso code written for native collections, such as `new BigSet(values)`,\nthrew. They now take initial entries first, and the maximum chunk size\nsecond.\n\n* Construct the maps of the tests from their entries\n\nA single constructor type per map class both checks that it takes entries\nas a native Map does and creates the maps, instead of a separate factory.\n\n* Document that the constructors add their entries through add and set",
          "timestamp": "2026-12-03T15:22:12+01:00",
          "tree_id": "03cfe3a4986228582ee4ef9bfd1b7128cbcb78e9",
          "url": "https://github.com/comunica/big-collections/commit/37364845270e797c0c3869943221150b26c25217"
        },
        "date": 1796308265877,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "1k keys, looked up 100 times > set > native Set",
            "value": 1.612,
            "range": "±2.3%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet",
            "value": 1.908,
            "range": "±1.0%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet relative to native",
            "value": 1.216,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet over four chunks",
            "value": 5.018,
            "range": "±1.7%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet over four chunks relative to native",
            "value": 3.104,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > map > native Map",
            "value": 1.811,
            "range": "±0.4%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap",
            "value": 2.203,
            "range": "±0.5%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap relative to native",
            "value": 1.283,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap over four chunks",
            "value": 5.548,
            "range": "±0.5%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap over four chunks relative to native",
            "value": 3.05,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord",
            "value": 2.363,
            "range": "±0.5%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord relative to native",
            "value": 0.864,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > record > plain object",
            "value": 2.738,
            "range": "±0.7%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord over four chunks",
            "value": 6.64,
            "range": "±0.6%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord over four chunks relative to native",
            "value": 2.418,
            "unit": "× native"
          },
          {
            "name": "100k keys > set > BigSet",
            "value": 71.488,
            "range": "±1.6%",
            "unit": "ms"
          },
          {
            "name": "100k keys > set > BigSet relative to native",
            "value": 0.974,
            "unit": "× native"
          },
          {
            "name": "100k keys > set > native Set",
            "value": 77.4,
            "range": "±3.8%",
            "unit": "ms"
          },
          {
            "name": "100k keys > set > BigSet over four chunks",
            "value": 91.639,
            "range": "±1.2%",
            "unit": "ms"
          },
          {
            "name": "100k keys > set > BigSet over four chunks relative to native",
            "value": 1.084,
            "unit": "× native"
          },
          {
            "name": "100k keys > map > BigMap",
            "value": 75.752,
            "range": "±4.0%",
            "unit": "ms"
          },
          {
            "name": "100k keys > map > BigMap relative to native",
            "value": 0.949,
            "unit": "× native"
          },
          {
            "name": "100k keys > map > native Map",
            "value": 78.98,
            "range": "±3.6%",
            "unit": "ms"
          },
          {
            "name": "100k keys > map > BigMap over four chunks",
            "value": 94.562,
            "range": "±1.1%",
            "unit": "ms"
          },
          {
            "name": "100k keys > map > BigMap over four chunks relative to native",
            "value": 1.22,
            "unit": "× native"
          },
          {
            "name": "100k keys > record > BigRecord",
            "value": 78.458,
            "range": "±2.5%",
            "unit": "ms"
          },
          {
            "name": "100k keys > record > BigRecord relative to native",
            "value": 0.836,
            "unit": "× native"
          },
          {
            "name": "100k keys > record > plain object",
            "value": 94.509,
            "range": "±3.5%",
            "unit": "ms"
          },
          {
            "name": "100k keys > record > BigRecord over four chunks",
            "value": 97.895,
            "range": "±2.3%",
            "unit": "ms"
          },
          {
            "name": "100k keys > record > BigRecord over four chunks relative to native",
            "value": 1.028,
            "unit": "× native"
          },
          {
            "name": "1M keys > set > BigSet",
            "value": 1553.138,
            "range": "±5.4%",
            "unit": "ms"
          },
          {
            "name": "1M keys > set > BigSet relative to native",
            "value": 0.947,
            "unit": "× native"
          },
          {
            "name": "1M keys > set > native Set",
            "value": 1661.616,
            "range": "±2.5%",
            "unit": "ms"
          },
          {
            "name": "1M keys > set > BigSet over four chunks",
            "value": 2169.277,
            "range": "±22.0%",
            "unit": "ms"
          },
          {
            "name": "1M keys > set > BigSet over four chunks relative to native",
            "value": 1.258,
            "unit": "× native"
          },
          {
            "name": "1M keys > map > native Map",
            "value": 1811.09,
            "range": "±4.0%",
            "unit": "ms"
          },
          {
            "name": "1M keys > map > BigMap",
            "value": 1887.952,
            "range": "±4.1%",
            "unit": "ms"
          },
          {
            "name": "1M keys > map > BigMap relative to native",
            "value": 1.021,
            "unit": "× native"
          },
          {
            "name": "1M keys > map > BigMap over four chunks",
            "value": 2457.707,
            "range": "±2.1%",
            "unit": "ms"
          },
          {
            "name": "1M keys > map > BigMap over four chunks relative to native",
            "value": 1.342,
            "unit": "× native"
          },
          {
            "name": "1M keys > record > BigRecord",
            "value": 1612.25,
            "range": "±3.1%",
            "unit": "ms"
          },
          {
            "name": "1M keys > record > BigRecord relative to native",
            "value": 0.928,
            "unit": "× native"
          },
          {
            "name": "1M keys > record > plain object",
            "value": 1734.683,
            "range": "±2.1%",
            "unit": "ms"
          },
          {
            "name": "1M keys > record > BigRecord over four chunks",
            "value": 2163.206,
            "range": "±0.7%",
            "unit": "ms"
          },
          {
            "name": "1M keys > record > BigRecord over four chunks relative to native",
            "value": 1.272,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > set > BigSet",
            "value": 72.307,
            "range": "±4.4%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > set > BigSet relative to native",
            "value": 0.954,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > set > native Set",
            "value": 74.876,
            "range": "±6.2%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > set > BigSet over four chunks",
            "value": 75.09,
            "range": "±1.6%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > set > BigSet over four chunks relative to native",
            "value": 1.061,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > map > BigMap",
            "value": 74.986,
            "range": "±2.2%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > map > BigMap relative to native",
            "value": 0.911,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > map > BigMap over four chunks",
            "value": 84.594,
            "range": "±4.4%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > map > BigMap over four chunks relative to native",
            "value": 0.987,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > map > native Map",
            "value": 80.818,
            "range": "±4.8%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > record > BigRecord",
            "value": 110.544,
            "range": "±0.8%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > record > BigRecord relative to native",
            "value": 0.716,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > record > BigRecord over four chunks",
            "value": 116.739,
            "range": "±3.3%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > record > BigRecord over four chunks relative to native",
            "value": 0.754,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > record > plain object",
            "value": 157.29,
            "range": "±4.3%",
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jitse@reedonk8.be",
            "name": "Jitse De Smet",
            "username": "jitsedesmet"
          },
          "committer": {
            "email": "jitse@reedonk8.be",
            "name": "Jitse De Smet",
            "username": "jitsedesmet"
          },
          "distinct": true,
          "id": "d1db285d615a081c69dc9ae9daf82da7282b1e6c",
          "message": "Bump to release version v1.0.1",
          "timestamp": "2026-12-03T15:23:50+01:00",
          "tree_id": "9a88b7879dee2347da6f833bcb4f33de0779749a",
          "url": "https://github.com/comunica/big-collections/commit/d1db285d615a081c69dc9ae9daf82da7282b1e6c"
        },
        "date": 1796308663529,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "1k keys, looked up 100 times > set > native Set",
            "value": 1.676,
            "range": "±1.9%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet",
            "value": 2.063,
            "range": "±0.9%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet relative to native",
            "value": 1.169,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet over four chunks",
            "value": 8.963,
            "range": "±0.3%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet over four chunks relative to native",
            "value": 5.107,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > map > native Map",
            "value": 1.99,
            "range": "±0.8%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap",
            "value": 2.19,
            "range": "±0.6%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap relative to native",
            "value": 1.114,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap over four chunks",
            "value": 9.594,
            "range": "±0.3%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap over four chunks relative to native",
            "value": 4.741,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord",
            "value": 2.357,
            "range": "±0.8%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord relative to native",
            "value": 0.852,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > record > plain object",
            "value": 2.795,
            "range": "±0.8%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord over four chunks",
            "value": 10.755,
            "range": "±0.2%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord over four chunks relative to native",
            "value": 3.834,
            "unit": "× native"
          },
          {
            "name": "100k keys > set > BigSet",
            "value": 74.303,
            "range": "±1.6%",
            "unit": "ms"
          },
          {
            "name": "100k keys > set > BigSet relative to native",
            "value": 0.936,
            "unit": "× native"
          },
          {
            "name": "100k keys > set > native Set",
            "value": 80.119,
            "range": "±4.0%",
            "unit": "ms"
          },
          {
            "name": "100k keys > set > BigSet over four chunks",
            "value": 91.177,
            "range": "±0.8%",
            "unit": "ms"
          },
          {
            "name": "100k keys > set > BigSet over four chunks relative to native",
            "value": 1.125,
            "unit": "× native"
          },
          {
            "name": "100k keys > map > BigMap",
            "value": 78.24,
            "range": "±1.0%",
            "unit": "ms"
          },
          {
            "name": "100k keys > map > BigMap relative to native",
            "value": 0.891,
            "unit": "× native"
          },
          {
            "name": "100k keys > map > native Map",
            "value": 88.134,
            "range": "±3.8%",
            "unit": "ms"
          },
          {
            "name": "100k keys > map > BigMap over four chunks",
            "value": 95.546,
            "range": "±0.6%",
            "unit": "ms"
          },
          {
            "name": "100k keys > map > BigMap over four chunks relative to native",
            "value": 1.081,
            "unit": "× native"
          },
          {
            "name": "100k keys > record > BigRecord",
            "value": 87.549,
            "range": "±2.6%",
            "unit": "ms"
          },
          {
            "name": "100k keys > record > BigRecord relative to native",
            "value": 0.895,
            "unit": "× native"
          },
          {
            "name": "100k keys > record > plain object",
            "value": 96.99,
            "range": "±3.3%",
            "unit": "ms"
          },
          {
            "name": "100k keys > record > BigRecord over four chunks",
            "value": 105.394,
            "range": "±1.8%",
            "unit": "ms"
          },
          {
            "name": "100k keys > record > BigRecord over four chunks relative to native",
            "value": 1.084,
            "unit": "× native"
          },
          {
            "name": "1M keys > set > BigSet",
            "value": 1429.021,
            "range": "±6.7%",
            "unit": "ms"
          },
          {
            "name": "1M keys > set > BigSet relative to native",
            "value": 0.916,
            "unit": "× native"
          },
          {
            "name": "1M keys > set > BigSet over four chunks",
            "value": 1569.119,
            "range": "±1.5%",
            "unit": "ms"
          },
          {
            "name": "1M keys > set > BigSet over four chunks relative to native",
            "value": 0.991,
            "unit": "× native"
          },
          {
            "name": "1M keys > set > native Set",
            "value": 1598.375,
            "range": "±6.2%",
            "unit": "ms"
          },
          {
            "name": "1M keys > map > native Map",
            "value": 1549.058,
            "range": "±6.3%",
            "unit": "ms"
          },
          {
            "name": "1M keys > map > BigMap",
            "value": 1625.983,
            "range": "±5.6%",
            "unit": "ms"
          },
          {
            "name": "1M keys > map > BigMap relative to native",
            "value": 1.009,
            "unit": "× native"
          },
          {
            "name": "1M keys > map > BigMap over four chunks",
            "value": 1743.041,
            "range": "±3.8%",
            "unit": "ms"
          },
          {
            "name": "1M keys > map > BigMap over four chunks relative to native",
            "value": 1.063,
            "unit": "× native"
          },
          {
            "name": "1M keys > record > BigRecord",
            "value": 1391.732,
            "range": "±0.8%",
            "unit": "ms"
          },
          {
            "name": "1M keys > record > BigRecord relative to native",
            "value": 0.938,
            "unit": "× native"
          },
          {
            "name": "1M keys > record > plain object",
            "value": 1491.624,
            "range": "±2.2%",
            "unit": "ms"
          },
          {
            "name": "1M keys > record > BigRecord over four chunks",
            "value": 1826.362,
            "range": "±1.9%",
            "unit": "ms"
          },
          {
            "name": "1M keys > record > BigRecord over four chunks relative to native",
            "value": 1.236,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > set > BigSet",
            "value": 69.741,
            "range": "±2.1%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > set > BigSet relative to native",
            "value": 0.958,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > set > BigSet over four chunks",
            "value": 71.722,
            "range": "±1.0%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > set > BigSet over four chunks relative to native",
            "value": 0.984,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > set > native Set",
            "value": 73.625,
            "range": "±3.9%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > map > BigMap",
            "value": 75.485,
            "range": "±1.9%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > map > BigMap relative to native",
            "value": 0.912,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > map > BigMap over four chunks",
            "value": 77.637,
            "range": "±1.2%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > map > BigMap over four chunks relative to native",
            "value": 0.936,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > map > native Map",
            "value": 83.47,
            "range": "±5.2%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > record > BigRecord",
            "value": 103.069,
            "range": "±0.8%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > record > BigRecord relative to native",
            "value": 0.808,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > record > BigRecord over four chunks",
            "value": 107.459,
            "range": "±0.8%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > record > BigRecord over four chunks relative to native",
            "value": 0.847,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > record > plain object",
            "value": 127.869,
            "range": "±3.2%",
            "unit": "ms"
          }
        ]
      },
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
          "id": "7b5a0b703ac8d8bb240104728700522ddb624a97",
          "message": "Release through a publish-release script (#11)\n\n* Check the constructors against those of native collections\n\n`implements Set` and `implements Map` only check instances, so the\ncompiler did not notice that the constructors take a chunk size where\nnative ones take initial entries. Annotating the classes with native\nconstructor types makes it fail on this.\n\n* Take initial entries in the constructors, as native collections do\n\nThe constructors took the maximum chunk size as their first argument,\nso code written for native collections, such as `new BigSet(values)`,\nthrew. They now take initial entries first, and the maximum chunk size\nsecond.\n\n* Construct the maps of the tests from their entries\n\nA single constructor type per map class both checks that it takes entries\nas a native Map does and creates the maps, instead of a separate factory.\n\n* Document that the constructors add their entries through add and set\n\n* Name version commits as the releases so far\n\n`yarn version` now commits as \"Bump to release version v1.2.3\", as the\nfirst releases did by hand, without passing a message.\n\n* Release through a publish-release script\n\nIt asks for the new version, pushes the release commit and tag, and\nstages the package for approval on npm. Named after the script of\nComunica, as a script named publish would run after every npm publish.",
          "timestamp": "2026-12-03T15:43:29+01:00",
          "tree_id": "86c0093711987d843a2860db757959e458022900",
          "url": "https://github.com/comunica/big-collections/commit/7b5a0b703ac8d8bb240104728700522ddb624a97"
        },
        "date": 1796309522297,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "1k keys, looked up 100 times > set > native Set",
            "value": 1.226,
            "range": "±0.5%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet",
            "value": 1.463,
            "range": "±0.8%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet relative to native",
            "value": 1.34,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet over four chunks",
            "value": 3.808,
            "range": "±1.0%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet over four chunks relative to native",
            "value": 3.178,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > map > native Map",
            "value": 1.387,
            "range": "±0.7%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap",
            "value": 1.686,
            "range": "±0.6%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap relative to native",
            "value": 1.254,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap over four chunks",
            "value": 4.224,
            "range": "±0.5%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap over four chunks relative to native",
            "value": 3.074,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord",
            "value": 1.849,
            "range": "±1.3%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord relative to native",
            "value": 0.853,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > record > plain object",
            "value": 2.098,
            "range": "±1.0%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord over four chunks",
            "value": 5.117,
            "range": "±0.3%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord over four chunks relative to native",
            "value": 2.37,
            "unit": "× native"
          },
          {
            "name": "100k keys > set > BigSet",
            "value": 59.458,
            "range": "±5.1%",
            "unit": "ms"
          },
          {
            "name": "100k keys > set > BigSet relative to native",
            "value": 0.951,
            "unit": "× native"
          },
          {
            "name": "100k keys > set > native Set",
            "value": 63.697,
            "range": "±4.3%",
            "unit": "ms"
          },
          {
            "name": "100k keys > set > BigSet over four chunks",
            "value": 75.224,
            "range": "±1.8%",
            "unit": "ms"
          },
          {
            "name": "100k keys > set > BigSet over four chunks relative to native",
            "value": 1.203,
            "unit": "× native"
          },
          {
            "name": "100k keys > map > BigMap",
            "value": 66.172,
            "range": "±6.1%",
            "unit": "ms"
          },
          {
            "name": "100k keys > map > BigMap relative to native",
            "value": 0.919,
            "unit": "× native"
          },
          {
            "name": "100k keys > map > native Map",
            "value": 68.294,
            "range": "±4.7%",
            "unit": "ms"
          },
          {
            "name": "100k keys > map > BigMap over four chunks",
            "value": 82.839,
            "range": "±2.4%",
            "unit": "ms"
          },
          {
            "name": "100k keys > map > BigMap over four chunks relative to native",
            "value": 1.155,
            "unit": "× native"
          },
          {
            "name": "100k keys > record > BigRecord",
            "value": 75.459,
            "range": "±8.9%",
            "unit": "ms"
          },
          {
            "name": "100k keys > record > BigRecord relative to native",
            "value": 0.839,
            "unit": "× native"
          },
          {
            "name": "100k keys > record > BigRecord over four chunks",
            "value": 88.649,
            "range": "±4.6%",
            "unit": "ms"
          },
          {
            "name": "100k keys > record > BigRecord over four chunks relative to native",
            "value": 1.058,
            "unit": "× native"
          },
          {
            "name": "100k keys > record > plain object",
            "value": 90.263,
            "range": "±6.4%",
            "unit": "ms"
          },
          {
            "name": "1M keys > set > BigSet",
            "value": 1575.912,
            "range": "±5.2%",
            "unit": "ms"
          },
          {
            "name": "1M keys > set > BigSet relative to native",
            "value": 0.946,
            "unit": "× native"
          },
          {
            "name": "1M keys > set > native Set",
            "value": 1704.756,
            "range": "±8.3%",
            "unit": "ms"
          },
          {
            "name": "1M keys > set > BigSet over four chunks",
            "value": 2045.464,
            "range": "±1.8%",
            "unit": "ms"
          },
          {
            "name": "1M keys > set > BigSet over four chunks relative to native",
            "value": 1.211,
            "unit": "× native"
          },
          {
            "name": "1M keys > map > BigMap",
            "value": 1718.644,
            "range": "±5.8%",
            "unit": "ms"
          },
          {
            "name": "1M keys > map > BigMap relative to native",
            "value": 0.984,
            "unit": "× native"
          },
          {
            "name": "1M keys > map > native Map",
            "value": 1734.309,
            "range": "±2.7%",
            "unit": "ms"
          },
          {
            "name": "1M keys > map > BigMap over four chunks",
            "value": 2146.785,
            "range": "±8.5%",
            "unit": "ms"
          },
          {
            "name": "1M keys > map > BigMap over four chunks relative to native",
            "value": 1.237,
            "unit": "× native"
          },
          {
            "name": "1M keys > record > BigRecord",
            "value": 1359.384,
            "range": "±1.9%",
            "unit": "ms"
          },
          {
            "name": "1M keys > record > BigRecord relative to native",
            "value": 0.927,
            "unit": "× native"
          },
          {
            "name": "1M keys > record > plain object",
            "value": 1469.941,
            "range": "±2.6%",
            "unit": "ms"
          },
          {
            "name": "1M keys > record > BigRecord over four chunks",
            "value": 1810.664,
            "range": "±1.1%",
            "unit": "ms"
          },
          {
            "name": "1M keys > record > BigRecord over four chunks relative to native",
            "value": 1.243,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > set > BigSet",
            "value": 54.858,
            "range": "±2.4%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > set > BigSet relative to native",
            "value": 0.979,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > set > native Set",
            "value": 54.099,
            "range": "±3.1%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > set > BigSet over four chunks",
            "value": 57.336,
            "range": "±2.2%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > set > BigSet over four chunks relative to native",
            "value": 1.036,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > map > BigMap",
            "value": 57.19,
            "range": "±1.4%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > map > BigMap relative to native",
            "value": 0.94,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > map > BigMap over four chunks",
            "value": 58.888,
            "range": "±1.4%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > map > BigMap over four chunks relative to native",
            "value": 0.955,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > map > native Map",
            "value": 62.32,
            "range": "±6.1%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > record > BigRecord over four chunks",
            "value": 90.194,
            "range": "±2.4%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > record > BigRecord over four chunks relative to native",
            "value": 0.755,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > record > BigRecord",
            "value": 87.455,
            "range": "±0.9%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > record > BigRecord relative to native",
            "value": 0.754,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > record > plain object",
            "value": 117.043,
            "range": "±3.8%",
            "unit": "ms"
          }
        ]
      },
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
          "id": "c6c73f6ee12f3e831c5842ad635fc72d2546ca09",
          "message": "Benchmark iteration alone (#13)\n\n* Benchmark iteration alone, and show the slowest run in comparisons\n\nThe \"iterated and deleted\" benchmarks time inserts and deletions too, so a 4x slower iteration showed as 14-30%.\ntest/iteration.bench.ts iterates over prebuilt collections with for...of, destructured for...of and forEach,\nand over a small collection many times, each against its native counterpart.\n\nEach benchmark builds its collection per phase and releases it after, as Vitest keeps registered functions alive:\notherwise the collections of earlier tests made each forced garbage collection several times slower.\n\nCI runs the iteration benchmarks in four processes per side, as iteration can run in a slow mode in some processes\nonly, and the comparison shows the slowest run next to the fastest so such a mode becomes visible.\n\n* Simplify the shared benchmark code\n\n- Warm up all collection types when the shared module loads, so no bench file can forget it.\n- Pass factories instead of a workload key, and default rounds in one place.\n- Put getSlowest next to getFastest, and compute the fastest run once per row.\n- Register benchmarks as synchronous, as tinybench otherwise calls the function once to find out.\n\n* Address review: report order, new bench files, history samples\n\n- Read reports in numeric order, so run 10 no longer comes before run 2 and the rows keep the order of the runs.\n- Run all bench files in CI, then the iteration ones once more, so a new bench file is compared too.\n- Run the iteration benchmarks twice as often in the history, as in the comparison.\n- Throw when a benchmark runs outside a phase instead of timing nothing.\n- Round the four-chunk size up, and allow iteration comparisons two minutes.\n\n* Drop the slowest run and the extra iteration runs\n\nWith two runs per side, the slowest run mostly showed runner drift, and even four runs caught a slow mode that hits\none process in five only 59% of the time. The comparison stays on the fastest run, and CI runs all bench files as before.",
          "timestamp": "2026-12-04T15:16:14+01:00",
          "tree_id": "2741af660fca37d143eb83b78b7ebe2225931feb",
          "url": "https://github.com/comunica/big-collections/commit/c6c73f6ee12f3e831c5842ad635fc72d2546ca09"
        },
        "date": 1796394420528,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "1k keys, looked up 100 times > set > native Set",
            "value": 2.225,
            "range": "±2.3%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet",
            "value": 2.396,
            "range": "±1.0%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet relative to native",
            "value": 1.065,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet over four chunks",
            "value": 10.374,
            "range": "±0.3%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet over four chunks relative to native",
            "value": 4.608,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > map > native Map",
            "value": 2.378,
            "range": "±1.4%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap",
            "value": 2.667,
            "range": "±0.9%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap relative to native",
            "value": 1.124,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap over four chunks",
            "value": 11.167,
            "range": "±0.4%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap over four chunks relative to native",
            "value": 4.749,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord",
            "value": 2.975,
            "range": "±1.3%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord relative to native",
            "value": 0.84,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > record > plain object",
            "value": 3.54,
            "range": "±0.9%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord over four chunks",
            "value": 12.99,
            "range": "±0.6%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord over four chunks relative to native",
            "value": 3.684,
            "unit": "× native"
          },
          {
            "name": "100k keys > set > BigSet",
            "value": 93.854,
            "range": "±4.3%",
            "unit": "ms"
          },
          {
            "name": "100k keys > set > BigSet relative to native",
            "value": 0.963,
            "unit": "× native"
          },
          {
            "name": "100k keys > set > native Set",
            "value": 97.867,
            "range": "±3.7%",
            "unit": "ms"
          },
          {
            "name": "100k keys > set > BigSet over four chunks",
            "value": 111.13,
            "range": "±2.0%",
            "unit": "ms"
          },
          {
            "name": "100k keys > set > BigSet over four chunks relative to native",
            "value": 1.118,
            "unit": "× native"
          },
          {
            "name": "100k keys > map > BigMap",
            "value": 108.177,
            "range": "±1.9%",
            "unit": "ms"
          },
          {
            "name": "100k keys > map > BigMap relative to native",
            "value": 0.977,
            "unit": "× native"
          },
          {
            "name": "100k keys > map > native Map",
            "value": 112.742,
            "range": "±3.7%",
            "unit": "ms"
          },
          {
            "name": "100k keys > map > BigMap over four chunks",
            "value": 119.942,
            "range": "±1.8%",
            "unit": "ms"
          },
          {
            "name": "100k keys > map > BigMap over four chunks relative to native",
            "value": 1.079,
            "unit": "× native"
          },
          {
            "name": "100k keys > record > BigRecord",
            "value": 110.513,
            "range": "±3.6%",
            "unit": "ms"
          },
          {
            "name": "100k keys > record > BigRecord relative to native",
            "value": 0.845,
            "unit": "× native"
          },
          {
            "name": "100k keys > record > plain object",
            "value": 131.921,
            "range": "±3.6%",
            "unit": "ms"
          },
          {
            "name": "100k keys > record > BigRecord over four chunks",
            "value": 130.382,
            "range": "±3.9%",
            "unit": "ms"
          },
          {
            "name": "100k keys > record > BigRecord over four chunks relative to native",
            "value": 1.027,
            "unit": "× native"
          },
          {
            "name": "1M keys > set > BigSet",
            "value": 1788.072,
            "range": "±2.4%",
            "unit": "ms"
          },
          {
            "name": "1M keys > set > BigSet relative to native",
            "value": 0.998,
            "unit": "× native"
          },
          {
            "name": "1M keys > set > native Set",
            "value": 1785.879,
            "range": "±2.0%",
            "unit": "ms"
          },
          {
            "name": "1M keys > set > BigSet over four chunks",
            "value": 2103.757,
            "range": "±4.9%",
            "unit": "ms"
          },
          {
            "name": "1M keys > set > BigSet over four chunks relative to native",
            "value": 1.194,
            "unit": "× native"
          },
          {
            "name": "1M keys > map > BigMap",
            "value": 1809.137,
            "range": "±2.8%",
            "unit": "ms"
          },
          {
            "name": "1M keys > map > BigMap relative to native",
            "value": 0.994,
            "unit": "× native"
          },
          {
            "name": "1M keys > map > native Map",
            "value": 1813.124,
            "range": "±1.9%",
            "unit": "ms"
          },
          {
            "name": "1M keys > map > BigMap over four chunks",
            "value": 2254.169,
            "range": "±2.1%",
            "unit": "ms"
          },
          {
            "name": "1M keys > map > BigMap over four chunks relative to native",
            "value": 1.232,
            "unit": "× native"
          },
          {
            "name": "1M keys > record > BigRecord",
            "value": 1518.952,
            "range": "±3.5%",
            "unit": "ms"
          },
          {
            "name": "1M keys > record > BigRecord relative to native",
            "value": 0.908,
            "unit": "× native"
          },
          {
            "name": "1M keys > record > plain object",
            "value": 1683.148,
            "range": "±4.0%",
            "unit": "ms"
          },
          {
            "name": "1M keys > record > BigRecord over four chunks",
            "value": 1992.832,
            "range": "±0.6%",
            "unit": "ms"
          },
          {
            "name": "1M keys > record > BigRecord over four chunks relative to native",
            "value": 1.191,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > set > BigSet over four chunks",
            "value": 86.497,
            "range": "±2.3%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > set > BigSet over four chunks relative to native",
            "value": 0.938,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > set > BigSet",
            "value": 87.201,
            "range": "±1.9%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > set > BigSet relative to native",
            "value": 0.969,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > set > native Set",
            "value": 86.401,
            "range": "±3.7%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > map > BigMap over four chunks",
            "value": 94.843,
            "range": "±2.1%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > map > BigMap over four chunks relative to native",
            "value": 0.942,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > map > BigMap",
            "value": 99.143,
            "range": "±4.6%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > map > BigMap relative to native",
            "value": 0.987,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > map > native Map",
            "value": 97.146,
            "range": "±5.6%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > record > BigRecord",
            "value": 128.676,
            "range": "±3.0%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > record > BigRecord relative to native",
            "value": 0.754,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > record > BigRecord over four chunks",
            "value": 130.206,
            "range": "±1.3%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > record > BigRecord over four chunks relative to native",
            "value": 0.765,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > record > plain object",
            "value": 168.252,
            "range": "±3.8%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > set > native Set",
            "value": 1.912,
            "range": "±16.5%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > set > BigSet",
            "value": 4.024,
            "range": "±7.2%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > set > BigSet relative to native",
            "value": 2.104,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over values > set > BigSet over four chunks",
            "value": 4.11,
            "range": "±5.8%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > set > BigSet over four chunks relative to native",
            "value": 2.249,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over values > map > native Map",
            "value": 1.827,
            "range": "±10.7%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > map > BigMap over four chunks",
            "value": 3.918,
            "range": "±6.9%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > map > BigMap over four chunks relative to native",
            "value": 2.056,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over values > map > BigMap",
            "value": 3.953,
            "range": "±2.9%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > map > BigMap relative to native",
            "value": 2.1,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over values > record > BigRecord over four chunks",
            "value": 21.593,
            "range": "±0.3%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > record > BigRecord over four chunks relative to native",
            "value": 0.594,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over values > record > BigRecord",
            "value": 24.206,
            "range": "±1.0%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > record > BigRecord relative to native",
            "value": 0.669,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over values > record > plain object",
            "value": 35.689,
            "range": "±1.8%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > set > BigSet over four chunks",
            "value": 3.882,
            "range": "±1.7%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > set > BigSet over four chunks relative to native",
            "value": 0.935,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over destructured entries > set > BigSet",
            "value": 4.083,
            "range": "±5.5%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > set > BigSet relative to native",
            "value": 0.999,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over destructured entries > set > native Set",
            "value": 4.212,
            "range": "±16.4%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > map > native Map",
            "value": 4.096,
            "range": "±15.5%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > map > BigMap",
            "value": 5.627,
            "range": "±10.9%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > map > BigMap relative to native",
            "value": 1.35,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over destructured entries > map > BigMap over four chunks",
            "value": 5.407,
            "range": "±7.0%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > map > BigMap over four chunks relative to native",
            "value": 1.339,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over destructured entries > record > BigRecord over four chunks",
            "value": 25.908,
            "range": "±4.5%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > record > BigRecord over four chunks relative to native",
            "value": 0.622,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over destructured entries > record > BigRecord",
            "value": 28.503,
            "range": "±4.4%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > record > BigRecord relative to native",
            "value": 0.689,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over destructured entries > record > plain object",
            "value": 40.216,
            "range": "±1.9%",
            "unit": "ms"
          },
          {
            "name": "100k keys, forEach > set > native Set",
            "value": 2.469,
            "range": "±3.3%",
            "unit": "ms"
          },
          {
            "name": "100k keys, forEach > set > BigSet over four chunks",
            "value": 2.915,
            "range": "±1.6%",
            "unit": "ms"
          },
          {
            "name": "100k keys, forEach > set > BigSet over four chunks relative to native",
            "value": 1.177,
            "unit": "× native"
          },
          {
            "name": "100k keys, forEach > set > BigSet",
            "value": 2.846,
            "range": "±1.7%",
            "unit": "ms"
          },
          {
            "name": "100k keys, forEach > set > BigSet relative to native",
            "value": 1.166,
            "unit": "× native"
          },
          {
            "name": "100k keys, forEach > map > native Map",
            "value": 2.504,
            "range": "±3.5%",
            "unit": "ms"
          },
          {
            "name": "100k keys, forEach > map > BigMap over four chunks",
            "value": 2.988,
            "range": "±1.7%",
            "unit": "ms"
          },
          {
            "name": "100k keys, forEach > map > BigMap over four chunks relative to native",
            "value": 1.193,
            "unit": "× native"
          },
          {
            "name": "100k keys, forEach > map > BigMap",
            "value": 2.988,
            "range": "±1.7%",
            "unit": "ms"
          },
          {
            "name": "100k keys, forEach > map > BigMap relative to native",
            "value": 1.188,
            "unit": "× native"
          },
          {
            "name": "8 keys, for...of over values 100k times > set > native Set",
            "value": 6.708,
            "range": "±13.1%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > set > BigSet",
            "value": 48.562,
            "range": "±0.8%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > set > BigSet relative to native",
            "value": 7.23,
            "unit": "× native"
          },
          {
            "name": "8 keys, for...of over values 100k times > set > BigSet over four chunks",
            "value": 84.64,
            "range": "±0.7%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > set > BigSet over four chunks relative to native",
            "value": 12.654,
            "unit": "× native"
          },
          {
            "name": "8 keys, for...of over values 100k times > map > native Map",
            "value": 7.03,
            "range": "±13.9%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > map > BigMap",
            "value": 48.177,
            "range": "±0.3%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > map > BigMap relative to native",
            "value": 6.862,
            "unit": "× native"
          },
          {
            "name": "8 keys, for...of over values 100k times > map > BigMap over four chunks",
            "value": 84.106,
            "range": "±0.2%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > map > BigMap over four chunks relative to native",
            "value": 12.005,
            "unit": "× native"
          },
          {
            "name": "8 keys, for...of over values 100k times > record > plain object",
            "value": 15.894,
            "range": "±5.4%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > record > BigRecord",
            "value": 115.752,
            "range": "±0.6%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > record > BigRecord relative to native",
            "value": 7.227,
            "unit": "× native"
          },
          {
            "name": "8 keys, for...of over values 100k times > record > BigRecord over four chunks",
            "value": 208.887,
            "range": "±0.1%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > record > BigRecord over four chunks relative to native",
            "value": 13.131,
            "unit": "× native"
          }
        ]
      },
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
          "id": "0f85a06ff17210373808f697769b4d036dbd4426",
          "message": "Iterate with a hand-written iterator and keep pins in shared weak maps (#12)\n\n* Iterate with a hand-written iterator and keep pins in shared weak maps\n\nGenerators made iterating about three times slower than over native\ncollections, and the per-collection pin maps took most of the memory of\nsmall collections.\n\n* Build the iterator on iterateChunks and keep all pin counting in chunkPins\n\n* Keep the Generator interface of iterators and release chunks on errors\n\n* Fix the iteration regression in the benchmarks\n\nGive keys, values and entries their own iterator, so each call site sees\nfew kinds of chunk iterators, iterate record chunks by hand instead of\nwith generators, and keep one iterator of each class alive, as V8\ndiscards the optimized code of iterators whose hidden classes die in a\ngarbage collection.\n\n* Keep iterators alive in the benchmarks instead of the library, and simplify the iterators\n\n* Declare record chunk iterators with types of older TypeScript versions\n\n* Keep iterator hidden classes alive in the library again, pass return values on, and import with .js extensions\n\nIterators are short-lived in real programs too, unlike the collections\nthe benchmarks keep alive, so their hidden classes die in garbage\ncollections outside the benchmarks as well.\n\n* Simplify the iterators and reuse keepHiddenClassesAlive in the benchmarks\n\n* Move the iterators of collections and record chunks into their own files\n\n* reinstate my comments",
          "timestamp": "2026-12-07T10:33:37+01:00",
          "tree_id": "da2f4cc1eeee3da8359bb037799e4d896e936aeb",
          "url": "https://github.com/comunica/big-collections/commit/0f85a06ff17210373808f697769b4d036dbd4426"
        },
        "date": 1796636590705,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "1k keys, looked up 100 times > set > native Set",
            "value": 1.634,
            "range": "±1.5%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet",
            "value": 1.954,
            "range": "±2.7%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet relative to native",
            "value": 1.186,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet over four chunks",
            "value": 6.634,
            "range": "±1.6%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet over four chunks relative to native",
            "value": 4.01,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > map > native Map",
            "value": 1.994,
            "range": "±4.9%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap",
            "value": 2.328,
            "range": "±0.6%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap relative to native",
            "value": 1.159,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap over four chunks",
            "value": 7.857,
            "range": "±1.0%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap over four chunks relative to native",
            "value": 4.006,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord",
            "value": 2.713,
            "range": "±0.7%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord relative to native",
            "value": 0.78,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > record > plain object",
            "value": 3.436,
            "range": "±1.0%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord over four chunks",
            "value": 10.404,
            "range": "±0.4%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord over four chunks relative to native",
            "value": 3.005,
            "unit": "× native"
          },
          {
            "name": "100k keys > set > BigSet",
            "value": 68.981,
            "range": "±3.1%",
            "unit": "ms"
          },
          {
            "name": "100k keys > set > BigSet relative to native",
            "value": 0.964,
            "unit": "× native"
          },
          {
            "name": "100k keys > set > native Set",
            "value": 71.704,
            "range": "±3.5%",
            "unit": "ms"
          },
          {
            "name": "100k keys > set > BigSet over four chunks",
            "value": 88.508,
            "range": "±1.8%",
            "unit": "ms"
          },
          {
            "name": "100k keys > set > BigSet over four chunks relative to native",
            "value": 1.238,
            "unit": "× native"
          },
          {
            "name": "100k keys > map > BigMap",
            "value": 70.27,
            "range": "±4.3%",
            "unit": "ms"
          },
          {
            "name": "100k keys > map > BigMap relative to native",
            "value": 0.919,
            "unit": "× native"
          },
          {
            "name": "100k keys > map > native Map",
            "value": 77.114,
            "range": "±4.8%",
            "unit": "ms"
          },
          {
            "name": "100k keys > map > BigMap over four chunks",
            "value": 87.823,
            "range": "±0.5%",
            "unit": "ms"
          },
          {
            "name": "100k keys > map > BigMap over four chunks relative to native",
            "value": 1.146,
            "unit": "× native"
          },
          {
            "name": "100k keys > record > BigRecord",
            "value": 81.051,
            "range": "±3.6%",
            "unit": "ms"
          },
          {
            "name": "100k keys > record > BigRecord relative to native",
            "value": 0.831,
            "unit": "× native"
          },
          {
            "name": "100k keys > record > plain object",
            "value": 100.395,
            "range": "±4.1%",
            "unit": "ms"
          },
          {
            "name": "100k keys > record > BigRecord over four chunks",
            "value": 100.427,
            "range": "±2.4%",
            "unit": "ms"
          },
          {
            "name": "100k keys > record > BigRecord over four chunks relative to native",
            "value": 1.001,
            "unit": "× native"
          },
          {
            "name": "1M keys > set > BigSet",
            "value": 1389.29,
            "range": "±3.2%",
            "unit": "ms"
          },
          {
            "name": "1M keys > set > BigSet relative to native",
            "value": 1,
            "unit": "× native"
          },
          {
            "name": "1M keys > set > native Set",
            "value": 1393.159,
            "range": "±5.5%",
            "unit": "ms"
          },
          {
            "name": "1M keys > set > BigSet over four chunks",
            "value": 1683.79,
            "range": "±1.0%",
            "unit": "ms"
          },
          {
            "name": "1M keys > set > BigSet over four chunks relative to native",
            "value": 1.211,
            "unit": "× native"
          },
          {
            "name": "1M keys > map > native Map",
            "value": 1466.226,
            "range": "±3.3%",
            "unit": "ms"
          },
          {
            "name": "1M keys > map > BigMap",
            "value": 1466.412,
            "range": "±3.4%",
            "unit": "ms"
          },
          {
            "name": "1M keys > map > BigMap relative to native",
            "value": 0.998,
            "unit": "× native"
          },
          {
            "name": "1M keys > map > BigMap over four chunks",
            "value": 1914.537,
            "range": "±3.1%",
            "unit": "ms"
          },
          {
            "name": "1M keys > map > BigMap over four chunks relative to native",
            "value": 1.307,
            "unit": "× native"
          },
          {
            "name": "1M keys > record > BigRecord",
            "value": 1417.609,
            "range": "±3.7%",
            "unit": "ms"
          },
          {
            "name": "1M keys > record > BigRecord relative to native",
            "value": 0.906,
            "unit": "× native"
          },
          {
            "name": "1M keys > record > plain object",
            "value": 1569.09,
            "range": "±2.0%",
            "unit": "ms"
          },
          {
            "name": "1M keys > record > BigRecord over four chunks",
            "value": 1917.057,
            "range": "±2.0%",
            "unit": "ms"
          },
          {
            "name": "1M keys > record > BigRecord over four chunks relative to native",
            "value": 1.225,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > set > BigSet",
            "value": 64.796,
            "range": "±2.7%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > set > BigSet relative to native",
            "value": 0.991,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > set > native Set",
            "value": 66.334,
            "range": "±3.9%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > set > BigSet over four chunks",
            "value": 67.929,
            "range": "±0.7%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > set > BigSet over four chunks relative to native",
            "value": 1.039,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > map > BigMap",
            "value": 69.833,
            "range": "±4.8%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > map > BigMap relative to native",
            "value": 0.926,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > map > BigMap over four chunks",
            "value": 71.615,
            "range": "±1.2%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > map > BigMap over four chunks relative to native",
            "value": 0.949,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > map > native Map",
            "value": 75.131,
            "range": "±6.9%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > record > BigRecord",
            "value": 105.983,
            "range": "±3.5%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > record > BigRecord relative to native",
            "value": 0.717,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > record > BigRecord over four chunks",
            "value": 106.167,
            "range": "±1.1%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > record > BigRecord over four chunks relative to native",
            "value": 0.721,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > record > plain object",
            "value": 148.068,
            "range": "±4.2%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > set > native Set",
            "value": 1.692,
            "range": "±15.6%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > set > BigSet over four chunks",
            "value": 1.86,
            "range": "±17.3%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > set > BigSet over four chunks relative to native",
            "value": 1.101,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over values > set > BigSet",
            "value": 1.781,
            "range": "±11.1%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > set > BigSet relative to native",
            "value": 1.087,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over values > map > native Map",
            "value": 1.662,
            "range": "±13.8%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > map > BigMap",
            "value": 1.945,
            "range": "±8.2%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > map > BigMap relative to native",
            "value": 1.18,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over values > map > BigMap over four chunks",
            "value": 1.958,
            "range": "±8.3%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > map > BigMap over four chunks relative to native",
            "value": 1.157,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over values > record > BigRecord over four chunks",
            "value": 15.156,
            "range": "±0.2%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > record > BigRecord over four chunks relative to native",
            "value": 0.49,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over values > record > BigRecord",
            "value": 16.951,
            "range": "±0.7%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > record > BigRecord relative to native",
            "value": 0.55,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over values > record > plain object",
            "value": 30.437,
            "range": "±1.0%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > set > BigSet over four chunks",
            "value": 1.621,
            "range": "±1.5%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > set > BigSet over four chunks relative to native",
            "value": 0.461,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over destructured entries > set > BigSet",
            "value": 2.462,
            "range": "±43.3%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > set > BigSet relative to native",
            "value": 0.702,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over destructured entries > set > native Set",
            "value": 3.431,
            "range": "±18.7%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > map > BigMap over four chunks",
            "value": 1.646,
            "range": "±0.6%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > map > BigMap over four chunks relative to native",
            "value": 0.455,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over destructured entries > map > BigMap",
            "value": 2.385,
            "range": "±30.6%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > map > BigMap relative to native",
            "value": 0.682,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over destructured entries > map > native Map",
            "value": 3.534,
            "range": "±19.2%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > record > BigRecord over four chunks",
            "value": 15.578,
            "range": "±0.5%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > record > BigRecord over four chunks relative to native",
            "value": 0.458,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over destructured entries > record > BigRecord",
            "value": 17.489,
            "range": "±1.3%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > record > BigRecord relative to native",
            "value": 0.514,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over destructured entries > record > plain object",
            "value": 34.085,
            "range": "±1.7%",
            "unit": "ms"
          },
          {
            "name": "100k keys, forEach > set > native Set",
            "value": 2.246,
            "range": "±3.2%",
            "unit": "ms"
          },
          {
            "name": "100k keys, forEach > set > BigSet",
            "value": 2.694,
            "range": "±1.2%",
            "unit": "ms"
          },
          {
            "name": "100k keys, forEach > set > BigSet relative to native",
            "value": 1.225,
            "unit": "× native"
          },
          {
            "name": "100k keys, forEach > set > BigSet over four chunks",
            "value": 2.706,
            "range": "±1.2%",
            "unit": "ms"
          },
          {
            "name": "100k keys, forEach > set > BigSet over four chunks relative to native",
            "value": 1.223,
            "unit": "× native"
          },
          {
            "name": "100k keys, forEach > map > native Map",
            "value": 2.391,
            "range": "±2.6%",
            "unit": "ms"
          },
          {
            "name": "100k keys, forEach > map > BigMap over four chunks",
            "value": 2.874,
            "range": "±1.8%",
            "unit": "ms"
          },
          {
            "name": "100k keys, forEach > map > BigMap over four chunks relative to native",
            "value": 1.2,
            "unit": "× native"
          },
          {
            "name": "100k keys, forEach > map > BigMap",
            "value": 2.883,
            "range": "±1.5%",
            "unit": "ms"
          },
          {
            "name": "100k keys, forEach > map > BigMap relative to native",
            "value": 1.201,
            "unit": "× native"
          },
          {
            "name": "8 keys, for...of over values 100k times > set > native Set",
            "value": 6.727,
            "range": "±13.4%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > set > BigSet",
            "value": 48.854,
            "range": "±1.7%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > set > BigSet relative to native",
            "value": 7.105,
            "unit": "× native"
          },
          {
            "name": "8 keys, for...of over values 100k times > set > BigSet over four chunks",
            "value": 132.829,
            "range": "±0.4%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > set > BigSet over four chunks relative to native",
            "value": 19.572,
            "unit": "× native"
          },
          {
            "name": "8 keys, for...of over values 100k times > map > native Map",
            "value": 6.903,
            "range": "±15.0%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > map > BigMap",
            "value": 47.847,
            "range": "±1.2%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > map > BigMap relative to native",
            "value": 6.98,
            "unit": "× native"
          },
          {
            "name": "8 keys, for...of over values 100k times > map > BigMap over four chunks",
            "value": 132.385,
            "range": "±0.2%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > map > BigMap over four chunks relative to native",
            "value": 19.583,
            "unit": "× native"
          },
          {
            "name": "8 keys, for...of over values 100k times > record > plain object",
            "value": 16.734,
            "range": "±3.9%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > record > BigRecord",
            "value": 96.795,
            "range": "±0.5%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > record > BigRecord relative to native",
            "value": 5.813,
            "unit": "× native"
          },
          {
            "name": "8 keys, for...of over values 100k times > record > BigRecord over four chunks",
            "value": 247.88,
            "range": "±0.3%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > record > BigRecord over four chunks relative to native",
            "value": 15.011,
            "unit": "× native"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jitse@reedonk8.be",
            "name": "Jitse De Smet",
            "username": "jitsedesmet"
          },
          "committer": {
            "email": "jitse@reedonk8.be",
            "name": "Jitse De Smet",
            "username": "jitsedesmet"
          },
          "distinct": true,
          "id": "e6fa7e50936b1001d8172271a56ac3fbc94374f0",
          "message": "Bump to release version v1.0.2-alpha.0",
          "timestamp": "2026-12-07T11:41:41+01:00",
          "tree_id": "dfdd544d1ae5e988343ae3d838e6ca63bab4b36c",
          "url": "https://github.com/comunica/big-collections/commit/e6fa7e50936b1001d8172271a56ac3fbc94374f0"
        },
        "date": 1796640708669,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "1k keys, looked up 100 times > set > native Set",
            "value": 1.689,
            "range": "±0.9%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet",
            "value": 1.929,
            "range": "±0.5%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet relative to native",
            "value": 1.123,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet over four chunks",
            "value": 6.652,
            "range": "±1.2%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet over four chunks relative to native",
            "value": 3.886,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > map > native Map",
            "value": 1.933,
            "range": "±0.7%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap",
            "value": 2.403,
            "range": "±0.7%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap relative to native",
            "value": 1.223,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap over four chunks",
            "value": 8.196,
            "range": "±1.4%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap over four chunks relative to native",
            "value": 4.23,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord",
            "value": 2.791,
            "range": "±0.5%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord relative to native",
            "value": 0.783,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > record > plain object",
            "value": 3.541,
            "range": "±0.5%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord over four chunks",
            "value": 10.383,
            "range": "±0.4%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord over four chunks relative to native",
            "value": 2.971,
            "unit": "× native"
          },
          {
            "name": "100k keys > set > BigSet",
            "value": 74.277,
            "range": "±4.3%",
            "unit": "ms"
          },
          {
            "name": "100k keys > set > BigSet relative to native",
            "value": 0.977,
            "unit": "× native"
          },
          {
            "name": "100k keys > set > native Set",
            "value": 76.666,
            "range": "±4.6%",
            "unit": "ms"
          },
          {
            "name": "100k keys > set > BigSet over four chunks",
            "value": 92.059,
            "range": "±1.6%",
            "unit": "ms"
          },
          {
            "name": "100k keys > set > BigSet over four chunks relative to native",
            "value": 1.189,
            "unit": "× native"
          },
          {
            "name": "100k keys > map > BigMap",
            "value": 74.249,
            "range": "±4.4%",
            "unit": "ms"
          },
          {
            "name": "100k keys > map > BigMap relative to native",
            "value": 0.932,
            "unit": "× native"
          },
          {
            "name": "100k keys > map > native Map",
            "value": 81.026,
            "range": "±5.2%",
            "unit": "ms"
          },
          {
            "name": "100k keys > map > BigMap over four chunks",
            "value": 92.388,
            "range": "±1.5%",
            "unit": "ms"
          },
          {
            "name": "100k keys > map > BigMap over four chunks relative to native",
            "value": 1.135,
            "unit": "× native"
          },
          {
            "name": "100k keys > record > BigRecord",
            "value": 87.674,
            "range": "±5.3%",
            "unit": "ms"
          },
          {
            "name": "100k keys > record > BigRecord relative to native",
            "value": 0.818,
            "unit": "× native"
          },
          {
            "name": "100k keys > record > BigRecord over four chunks",
            "value": 102.931,
            "range": "±2.4%",
            "unit": "ms"
          },
          {
            "name": "100k keys > record > BigRecord over four chunks relative to native",
            "value": 0.976,
            "unit": "× native"
          },
          {
            "name": "100k keys > record > plain object",
            "value": 106.162,
            "range": "±4.4%",
            "unit": "ms"
          },
          {
            "name": "1M keys > set > native Set",
            "value": 1514.803,
            "range": "±6.3%",
            "unit": "ms"
          },
          {
            "name": "1M keys > set > BigSet",
            "value": 1526.199,
            "range": "±8.2%",
            "unit": "ms"
          },
          {
            "name": "1M keys > set > BigSet relative to native",
            "value": 1.015,
            "unit": "× native"
          },
          {
            "name": "1M keys > set > BigSet over four chunks",
            "value": 1826.371,
            "range": "±4.8%",
            "unit": "ms"
          },
          {
            "name": "1M keys > set > BigSet over four chunks relative to native",
            "value": 1.23,
            "unit": "× native"
          },
          {
            "name": "1M keys > map > native Map",
            "value": 1550.832,
            "range": "±3.3%",
            "unit": "ms"
          },
          {
            "name": "1M keys > map > BigMap",
            "value": 1593.566,
            "range": "±2.7%",
            "unit": "ms"
          },
          {
            "name": "1M keys > map > BigMap relative to native",
            "value": 1.014,
            "unit": "× native"
          },
          {
            "name": "1M keys > map > BigMap over four chunks",
            "value": 2064.654,
            "range": "±2.2%",
            "unit": "ms"
          },
          {
            "name": "1M keys > map > BigMap over four chunks relative to native",
            "value": 1.3,
            "unit": "× native"
          },
          {
            "name": "1M keys > record > BigRecord",
            "value": 1492.941,
            "range": "±3.8%",
            "unit": "ms"
          },
          {
            "name": "1M keys > record > BigRecord relative to native",
            "value": 0.91,
            "unit": "× native"
          },
          {
            "name": "1M keys > record > plain object",
            "value": 1642.754,
            "range": "±1.9%",
            "unit": "ms"
          },
          {
            "name": "1M keys > record > BigRecord over four chunks",
            "value": 2029.942,
            "range": "±1.4%",
            "unit": "ms"
          },
          {
            "name": "1M keys > record > BigRecord over four chunks relative to native",
            "value": 1.241,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > set > BigSet",
            "value": 65.424,
            "range": "±3.1%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > set > BigSet relative to native",
            "value": 0.96,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > set > native Set",
            "value": 68.564,
            "range": "±4.2%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > set > BigSet over four chunks",
            "value": 70.091,
            "range": "±3.1%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > set > BigSet over four chunks relative to native",
            "value": 1.036,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > map > BigMap",
            "value": 70.676,
            "range": "±4.6%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > map > BigMap relative to native",
            "value": 0.959,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > map > BigMap over four chunks",
            "value": 74,
            "range": "±1.9%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > map > BigMap over four chunks relative to native",
            "value": 0.975,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > map > native Map",
            "value": 75.617,
            "range": "±5.8%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > record > BigRecord",
            "value": 111.466,
            "range": "±3.7%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > record > BigRecord relative to native",
            "value": 0.73,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > record > BigRecord over four chunks",
            "value": 110.769,
            "range": "±1.5%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > record > BigRecord over four chunks relative to native",
            "value": 0.728,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > record > plain object",
            "value": 153.17,
            "range": "±3.8%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > set > native Set",
            "value": 1.823,
            "range": "±19.6%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > set > BigSet",
            "value": 1.883,
            "range": "±12.1%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > set > BigSet relative to native",
            "value": 1.02,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over values > set > BigSet over four chunks",
            "value": 1.784,
            "range": "±10.5%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > set > BigSet over four chunks relative to native",
            "value": 0.987,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over values > map > BigMap",
            "value": 1.954,
            "range": "±7.7%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > map > BigMap relative to native",
            "value": 0.992,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over values > map > native Map",
            "value": 1.916,
            "range": "±14.4%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > map > BigMap over four chunks",
            "value": 1.936,
            "range": "±7.9%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > map > BigMap over four chunks relative to native",
            "value": 1.02,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over values > record > BigRecord over four chunks",
            "value": 15.308,
            "range": "±0.4%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > record > BigRecord over four chunks relative to native",
            "value": 0.492,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over values > record > BigRecord",
            "value": 17.274,
            "range": "±0.7%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > record > BigRecord relative to native",
            "value": 0.555,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over values > record > plain object",
            "value": 30.649,
            "range": "±1.3%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > set > BigSet over four chunks",
            "value": 1.63,
            "range": "±1.2%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > set > BigSet over four chunks relative to native",
            "value": 0.437,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over destructured entries > set > BigSet",
            "value": 2.499,
            "range": "±30.8%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > set > BigSet relative to native",
            "value": 0.682,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over destructured entries > set > native Set",
            "value": 3.633,
            "range": "±18.8%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > map > native Map",
            "value": 3.592,
            "range": "±17.8%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > map > BigMap over four chunks",
            "value": 1.66,
            "range": "±1.4%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > map > BigMap over four chunks relative to native",
            "value": 0.839,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over destructured entries > map > BigMap",
            "value": 2.439,
            "range": "±29.7%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > map > BigMap relative to native",
            "value": 0.975,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over destructured entries > record > BigRecord over four chunks",
            "value": 16.237,
            "range": "±1.3%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > record > BigRecord over four chunks relative to native",
            "value": 0.504,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over destructured entries > record > BigRecord",
            "value": 17.854,
            "range": "±1.5%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > record > BigRecord relative to native",
            "value": 0.531,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over destructured entries > record > plain object",
            "value": 34.192,
            "range": "±1.9%",
            "unit": "ms"
          },
          {
            "name": "100k keys, forEach > set > native Set",
            "value": 2.292,
            "range": "±2.2%",
            "unit": "ms"
          },
          {
            "name": "100k keys, forEach > set > BigSet over four chunks",
            "value": 2.729,
            "range": "±1.7%",
            "unit": "ms"
          },
          {
            "name": "100k keys, forEach > set > BigSet over four chunks relative to native",
            "value": 1.191,
            "unit": "× native"
          },
          {
            "name": "100k keys, forEach > set > BigSet",
            "value": 2.771,
            "range": "±1.2%",
            "unit": "ms"
          },
          {
            "name": "100k keys, forEach > set > BigSet relative to native",
            "value": 1.213,
            "unit": "× native"
          },
          {
            "name": "100k keys, forEach > map > native Map",
            "value": 2.417,
            "range": "±2.4%",
            "unit": "ms"
          },
          {
            "name": "100k keys, forEach > map > BigMap",
            "value": 2.889,
            "range": "±1.5%",
            "unit": "ms"
          },
          {
            "name": "100k keys, forEach > map > BigMap relative to native",
            "value": 1.181,
            "unit": "× native"
          },
          {
            "name": "100k keys, forEach > map > BigMap over four chunks",
            "value": 2.928,
            "range": "±1.6%",
            "unit": "ms"
          },
          {
            "name": "100k keys, forEach > map > BigMap over four chunks relative to native",
            "value": 1.197,
            "unit": "× native"
          },
          {
            "name": "8 keys, for...of over values 100k times > set > native Set",
            "value": 6.596,
            "range": "±13.3%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > set > BigSet",
            "value": 48.308,
            "range": "±1.7%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > set > BigSet relative to native",
            "value": 7.588,
            "unit": "× native"
          },
          {
            "name": "8 keys, for...of over values 100k times > set > BigSet over four chunks",
            "value": 132.13,
            "range": "±0.2%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > set > BigSet over four chunks relative to native",
            "value": 20.101,
            "unit": "× native"
          },
          {
            "name": "8 keys, for...of over values 100k times > map > native Map",
            "value": 6.916,
            "range": "±15.5%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > map > BigMap",
            "value": 49.447,
            "range": "±1.5%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > map > BigMap relative to native",
            "value": 7.262,
            "unit": "× native"
          },
          {
            "name": "8 keys, for...of over values 100k times > map > BigMap over four chunks",
            "value": 131.224,
            "range": "±0.2%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > map > BigMap over four chunks relative to native",
            "value": 19.026,
            "unit": "× native"
          },
          {
            "name": "8 keys, for...of over values 100k times > record > plain object",
            "value": 16.992,
            "range": "±3.9%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > record > BigRecord",
            "value": 96.864,
            "range": "±0.8%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > record > BigRecord relative to native",
            "value": 5.707,
            "unit": "× native"
          },
          {
            "name": "8 keys, for...of over values 100k times > record > BigRecord over four chunks",
            "value": 236.739,
            "range": "±0.2%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > record > BigRecord over four chunks relative to native",
            "value": 14.124,
            "unit": "× native"
          }
        ]
      },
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
          "id": "c390add6ba272b2478952eb5ea1ce3f7cd0ae0f0",
          "message": "Stage releases on the npm registry when run through yarn (#14)\n\nyarn run sets npm_config_registry to registry.yarnpkg.com for the\nscripts it runs, so npm stage publish sent the package there, where the\nnpm token is not valid, and failed with E401. Passing the registry on\nthe command line takes precedence over that environment variable.",
          "timestamp": "2026-12-07T11:48:09+01:00",
          "tree_id": "102037e049444bd02785b40b59e0ceed94e8682e",
          "url": "https://github.com/comunica/big-collections/commit/c390add6ba272b2478952eb5ea1ce3f7cd0ae0f0"
        },
        "date": 1796641205648,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "1k keys, looked up 100 times > set > native Set",
            "value": 1.734,
            "range": "±5.0%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet",
            "value": 1.972,
            "range": "±2.8%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet relative to native",
            "value": 1.11,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet over four chunks",
            "value": 6.532,
            "range": "±1.3%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet over four chunks relative to native",
            "value": 3.657,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > map > native Map",
            "value": 1.96,
            "range": "±0.9%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap",
            "value": 2.412,
            "range": "±1.4%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap relative to native",
            "value": 1.32,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap over four chunks",
            "value": 7.736,
            "range": "±1.2%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap over four chunks relative to native",
            "value": 3.94,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord",
            "value": 2.823,
            "range": "±0.5%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord relative to native",
            "value": 0.769,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > record > plain object",
            "value": 3.607,
            "range": "±1.7%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord over four chunks",
            "value": 10.61,
            "range": "±1.3%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord over four chunks relative to native",
            "value": 2.91,
            "unit": "× native"
          },
          {
            "name": "100k keys > set > BigSet",
            "value": 68.775,
            "range": "±3.8%",
            "unit": "ms"
          },
          {
            "name": "100k keys > set > BigSet relative to native",
            "value": 0.947,
            "unit": "× native"
          },
          {
            "name": "100k keys > set > native Set",
            "value": 72.33,
            "range": "±3.8%",
            "unit": "ms"
          },
          {
            "name": "100k keys > set > BigSet over four chunks",
            "value": 88.247,
            "range": "±1.2%",
            "unit": "ms"
          },
          {
            "name": "100k keys > set > BigSet over four chunks relative to native",
            "value": 1.213,
            "unit": "× native"
          },
          {
            "name": "100k keys > map > BigMap",
            "value": 69.412,
            "range": "±4.0%",
            "unit": "ms"
          },
          {
            "name": "100k keys > map > BigMap relative to native",
            "value": 0.922,
            "unit": "× native"
          },
          {
            "name": "100k keys > map > native Map",
            "value": 75.961,
            "range": "±4.6%",
            "unit": "ms"
          },
          {
            "name": "100k keys > map > BigMap over four chunks",
            "value": 88.205,
            "range": "±0.7%",
            "unit": "ms"
          },
          {
            "name": "100k keys > map > BigMap over four chunks relative to native",
            "value": 1.161,
            "unit": "× native"
          },
          {
            "name": "100k keys > record > BigRecord",
            "value": 78.931,
            "range": "±4.6%",
            "unit": "ms"
          },
          {
            "name": "100k keys > record > BigRecord relative to native",
            "value": 0.804,
            "unit": "× native"
          },
          {
            "name": "100k keys > record > BigRecord over four chunks",
            "value": 95.596,
            "range": "±1.3%",
            "unit": "ms"
          },
          {
            "name": "100k keys > record > BigRecord over four chunks relative to native",
            "value": 0.967,
            "unit": "× native"
          },
          {
            "name": "100k keys > record > plain object",
            "value": 99,
            "range": "±3.7%",
            "unit": "ms"
          },
          {
            "name": "1M keys > set > native Set",
            "value": 1302.983,
            "range": "±3.1%",
            "unit": "ms"
          },
          {
            "name": "1M keys > set > BigSet",
            "value": 1278.967,
            "range": "±3.7%",
            "unit": "ms"
          },
          {
            "name": "1M keys > set > BigSet relative to native",
            "value": 0.995,
            "unit": "× native"
          },
          {
            "name": "1M keys > set > BigSet over four chunks",
            "value": 1577.165,
            "range": "±1.4%",
            "unit": "ms"
          },
          {
            "name": "1M keys > set > BigSet over four chunks relative to native",
            "value": 1.216,
            "unit": "× native"
          },
          {
            "name": "1M keys > map > native Map",
            "value": 1395.547,
            "range": "±5.0%",
            "unit": "ms"
          },
          {
            "name": "1M keys > map > BigMap",
            "value": 1394.806,
            "range": "±3.9%",
            "unit": "ms"
          },
          {
            "name": "1M keys > map > BigMap relative to native",
            "value": 1.009,
            "unit": "× native"
          },
          {
            "name": "1M keys > map > BigMap over four chunks",
            "value": 1801.043,
            "range": "±1.2%",
            "unit": "ms"
          },
          {
            "name": "1M keys > map > BigMap over four chunks relative to native",
            "value": 1.287,
            "unit": "× native"
          },
          {
            "name": "1M keys > record > BigRecord",
            "value": 1378.292,
            "range": "±3.2%",
            "unit": "ms"
          },
          {
            "name": "1M keys > record > BigRecord relative to native",
            "value": 0.897,
            "unit": "× native"
          },
          {
            "name": "1M keys > record > plain object",
            "value": 1544.479,
            "range": "±4.5%",
            "unit": "ms"
          },
          {
            "name": "1M keys > record > BigRecord over four chunks",
            "value": 1862.985,
            "range": "±0.8%",
            "unit": "ms"
          },
          {
            "name": "1M keys > record > BigRecord over four chunks relative to native",
            "value": 1.224,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > set > native Set",
            "value": 66.789,
            "range": "±5.3%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > set > BigSet",
            "value": 65.453,
            "range": "±2.5%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > set > BigSet relative to native",
            "value": 0.992,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > set > BigSet over four chunks",
            "value": 67.86,
            "range": "±1.1%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > set > BigSet over four chunks relative to native",
            "value": 1.019,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > map > BigMap",
            "value": 72.656,
            "range": "±4.6%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > map > BigMap relative to native",
            "value": 0.961,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > map > BigMap over four chunks",
            "value": 71.186,
            "range": "±0.7%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > map > BigMap over four chunks relative to native",
            "value": 0.966,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > map > native Map",
            "value": 74.074,
            "range": "±6.8%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > record > BigRecord",
            "value": 104.631,
            "range": "±4.8%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > record > BigRecord relative to native",
            "value": 0.716,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > record > BigRecord over four chunks",
            "value": 106.417,
            "range": "±2.3%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > record > BigRecord over four chunks relative to native",
            "value": 0.733,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > record > plain object",
            "value": 144.23,
            "range": "±4.3%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > set > BigSet",
            "value": 1.794,
            "range": "±11.7%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > set > BigSet relative to native",
            "value": 1.052,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over values > set > BigSet over four chunks",
            "value": 1.826,
            "range": "±13.4%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > set > BigSet over four chunks relative to native",
            "value": 1.035,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over values > set > native Set",
            "value": 1.77,
            "range": "±20.3%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > map > native Map",
            "value": 1.753,
            "range": "±11.7%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > map > BigMap over four chunks",
            "value": 1.48,
            "range": "±3.7%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > map > BigMap over four chunks relative to native",
            "value": 0.948,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over values > map > BigMap",
            "value": 1.968,
            "range": "±8.7%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > map > BigMap relative to native",
            "value": 1.156,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over values > record > BigRecord over four chunks",
            "value": 15.184,
            "range": "±0.7%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > record > BigRecord over four chunks relative to native",
            "value": 0.493,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over values > record > BigRecord",
            "value": 17.025,
            "range": "±1.3%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > record > BigRecord relative to native",
            "value": 0.554,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over values > record > plain object",
            "value": 30.771,
            "range": "±1.0%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > set > BigSet over four chunks",
            "value": 1.612,
            "range": "±1.4%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > set > BigSet over four chunks relative to native",
            "value": 0.441,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over destructured entries > set > BigSet",
            "value": 2.437,
            "range": "±29.9%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > set > BigSet relative to native",
            "value": 0.663,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over destructured entries > set > native Set",
            "value": 3.468,
            "range": "±17.3%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > map > BigMap over four chunks",
            "value": 1.642,
            "range": "±0.9%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > map > BigMap over four chunks relative to native",
            "value": 0.454,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over destructured entries > map > BigMap",
            "value": 2.374,
            "range": "±31.4%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > map > BigMap relative to native",
            "value": 0.677,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over destructured entries > map > native Map",
            "value": 3.551,
            "range": "±17.3%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > record > BigRecord over four chunks",
            "value": 15.642,
            "range": "±0.6%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > record > BigRecord over four chunks relative to native",
            "value": 0.453,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over destructured entries > record > BigRecord",
            "value": 17.769,
            "range": "±1.5%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > record > BigRecord relative to native",
            "value": 0.514,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over destructured entries > record > plain object",
            "value": 34.43,
            "range": "±1.9%",
            "unit": "ms"
          },
          {
            "name": "100k keys, forEach > set > native Set",
            "value": 2.266,
            "range": "±2.5%",
            "unit": "ms"
          },
          {
            "name": "100k keys, forEach > set > BigSet",
            "value": 2.655,
            "range": "±1.1%",
            "unit": "ms"
          },
          {
            "name": "100k keys, forEach > set > BigSet relative to native",
            "value": 1.163,
            "unit": "× native"
          },
          {
            "name": "100k keys, forEach > set > BigSet over four chunks",
            "value": 2.664,
            "range": "±1.5%",
            "unit": "ms"
          },
          {
            "name": "100k keys, forEach > set > BigSet over four chunks relative to native",
            "value": 1.167,
            "unit": "× native"
          },
          {
            "name": "100k keys, forEach > map > native Map",
            "value": 2.293,
            "range": "±1.8%",
            "unit": "ms"
          },
          {
            "name": "100k keys, forEach > map > BigMap",
            "value": 2.795,
            "range": "±1.3%",
            "unit": "ms"
          },
          {
            "name": "100k keys, forEach > map > BigMap relative to native",
            "value": 1.214,
            "unit": "× native"
          },
          {
            "name": "100k keys, forEach > map > BigMap over four chunks",
            "value": 2.855,
            "range": "±2.5%",
            "unit": "ms"
          },
          {
            "name": "100k keys, forEach > map > BigMap over four chunks relative to native",
            "value": 1.229,
            "unit": "× native"
          },
          {
            "name": "8 keys, for...of over values 100k times > set > native Set",
            "value": 6.878,
            "range": "±13.4%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > set > BigSet",
            "value": 48.968,
            "range": "±1.3%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > set > BigSet relative to native",
            "value": 7.153,
            "unit": "× native"
          },
          {
            "name": "8 keys, for...of over values 100k times > set > BigSet over four chunks",
            "value": 132.995,
            "range": "±0.3%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > set > BigSet over four chunks relative to native",
            "value": 19.466,
            "unit": "× native"
          },
          {
            "name": "8 keys, for...of over values 100k times > map > native Map",
            "value": 6.787,
            "range": "±14.3%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > map > BigMap",
            "value": 47.875,
            "range": "±0.9%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > map > BigMap relative to native",
            "value": 7.097,
            "unit": "× native"
          },
          {
            "name": "8 keys, for...of over values 100k times > map > BigMap over four chunks",
            "value": 131.936,
            "range": "±0.3%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > map > BigMap over four chunks relative to native",
            "value": 19.602,
            "unit": "× native"
          },
          {
            "name": "8 keys, for...of over values 100k times > record > plain object",
            "value": 17.071,
            "range": "±4.9%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > record > BigRecord",
            "value": 96.171,
            "range": "±0.8%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > record > BigRecord relative to native",
            "value": 5.652,
            "unit": "× native"
          },
          {
            "name": "8 keys, for...of over values 100k times > record > BigRecord over four chunks",
            "value": 251.088,
            "range": "±0.2%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > record > BigRecord over four chunks relative to native",
            "value": 14.714,
            "unit": "× native"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jitse@reedonk8.be",
            "name": "Jitse De Smet",
            "username": "jitsedesmet"
          },
          "committer": {
            "email": "jitse@reedonk8.be",
            "name": "Jitse De Smet",
            "username": "jitsedesmet"
          },
          "distinct": true,
          "id": "3cc582d8f42888c3cf61fb68af5f93830449f810",
          "message": "Chore: fix repo in package.json",
          "timestamp": "2026-12-07T11:50:41+01:00",
          "tree_id": "e6e03dc433901c255adf332c822fee0cb7f0fa69",
          "url": "https://github.com/comunica/big-collections/commit/3cc582d8f42888c3cf61fb68af5f93830449f810"
        },
        "date": 1796641799362,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "1k keys, looked up 100 times > set > native Set",
            "value": 2.308,
            "range": "±3.5%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet",
            "value": 2.477,
            "range": "±1.5%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet relative to native",
            "value": 1.099,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet over four chunks",
            "value": 11.501,
            "range": "±1.1%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet over four chunks relative to native",
            "value": 4.954,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > map > native Map",
            "value": 2.658,
            "range": "±3.3%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap",
            "value": 2.942,
            "range": "±1.3%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap relative to native",
            "value": 1.091,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap over four chunks",
            "value": 12.571,
            "range": "±0.3%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap over four chunks relative to native",
            "value": 4.67,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord",
            "value": 3.181,
            "range": "±1.2%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord relative to native",
            "value": 0.843,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > record > plain object",
            "value": 3.837,
            "range": "±2.4%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord over four chunks",
            "value": 14.143,
            "range": "±0.3%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord over four chunks relative to native",
            "value": 3.679,
            "unit": "× native"
          },
          {
            "name": "100k keys > set > BigSet",
            "value": 91.194,
            "range": "±4.0%",
            "unit": "ms"
          },
          {
            "name": "100k keys > set > BigSet relative to native",
            "value": 0.916,
            "unit": "× native"
          },
          {
            "name": "100k keys > set > native Set",
            "value": 98.158,
            "range": "±4.3%",
            "unit": "ms"
          },
          {
            "name": "100k keys > set > BigSet over four chunks",
            "value": 109.998,
            "range": "±0.8%",
            "unit": "ms"
          },
          {
            "name": "100k keys > set > BigSet over four chunks relative to native",
            "value": 1.103,
            "unit": "× native"
          },
          {
            "name": "100k keys > map > BigMap",
            "value": 100.328,
            "range": "±4.6%",
            "unit": "ms"
          },
          {
            "name": "100k keys > map > BigMap relative to native",
            "value": 0.935,
            "unit": "× native"
          },
          {
            "name": "100k keys > map > native Map",
            "value": 107.842,
            "range": "±4.3%",
            "unit": "ms"
          },
          {
            "name": "100k keys > map > BigMap over four chunks",
            "value": 117.426,
            "range": "±1.0%",
            "unit": "ms"
          },
          {
            "name": "100k keys > map > BigMap over four chunks relative to native",
            "value": 1.093,
            "unit": "× native"
          },
          {
            "name": "100k keys > record > BigRecord",
            "value": 107.868,
            "range": "±2.4%",
            "unit": "ms"
          },
          {
            "name": "100k keys > record > BigRecord relative to native",
            "value": 0.849,
            "unit": "× native"
          },
          {
            "name": "100k keys > record > BigRecord over four chunks",
            "value": 128.418,
            "range": "±1.5%",
            "unit": "ms"
          },
          {
            "name": "100k keys > record > BigRecord over four chunks relative to native",
            "value": 1.003,
            "unit": "× native"
          },
          {
            "name": "100k keys > record > plain object",
            "value": 126.328,
            "range": "±2.6%",
            "unit": "ms"
          },
          {
            "name": "1M keys > set > native Set",
            "value": 2006.839,
            "range": "±3.6%",
            "unit": "ms"
          },
          {
            "name": "1M keys > set > BigSet",
            "value": 1997.53,
            "range": "±4.3%",
            "unit": "ms"
          },
          {
            "name": "1M keys > set > BigSet relative to native",
            "value": 0.991,
            "unit": "× native"
          },
          {
            "name": "1M keys > set > BigSet over four chunks",
            "value": 2284.647,
            "range": "±0.9%",
            "unit": "ms"
          },
          {
            "name": "1M keys > set > BigSet over four chunks relative to native",
            "value": 1.135,
            "unit": "× native"
          },
          {
            "name": "1M keys > map > BigMap",
            "value": 2113.691,
            "range": "±5.2%",
            "unit": "ms"
          },
          {
            "name": "1M keys > map > BigMap relative to native",
            "value": 1,
            "unit": "× native"
          },
          {
            "name": "1M keys > map > native Map",
            "value": 2104.218,
            "range": "±5.0%",
            "unit": "ms"
          },
          {
            "name": "1M keys > map > BigMap over four chunks",
            "value": 2483.867,
            "range": "±0.6%",
            "unit": "ms"
          },
          {
            "name": "1M keys > map > BigMap over four chunks relative to native",
            "value": 1.2,
            "unit": "× native"
          },
          {
            "name": "1M keys > record > BigRecord",
            "value": 1738.296,
            "range": "±2.3%",
            "unit": "ms"
          },
          {
            "name": "1M keys > record > BigRecord relative to native",
            "value": 0.939,
            "unit": "× native"
          },
          {
            "name": "1M keys > record > plain object",
            "value": 1847.432,
            "range": "±1.7%",
            "unit": "ms"
          },
          {
            "name": "1M keys > record > BigRecord over four chunks",
            "value": 2287.736,
            "range": "±0.5%",
            "unit": "ms"
          },
          {
            "name": "1M keys > record > BigRecord over four chunks relative to native",
            "value": 1.237,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > set > BigSet over four chunks",
            "value": 85.607,
            "range": "±0.8%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > set > BigSet over four chunks relative to native",
            "value": 0.977,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > set > BigSet",
            "value": 86.039,
            "range": "±4.3%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > set > BigSet relative to native",
            "value": 0.973,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > set > native Set",
            "value": 88.54,
            "range": "±4.0%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > map > BigMap over four chunks",
            "value": 93.206,
            "range": "±0.7%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > map > BigMap over four chunks relative to native",
            "value": 0.933,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > map > BigMap",
            "value": 98.624,
            "range": "±4.4%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > map > BigMap relative to native",
            "value": 0.98,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > map > native Map",
            "value": 101.536,
            "range": "±5.0%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > record > BigRecord over four chunks",
            "value": 134.079,
            "range": "±1.2%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > record > BigRecord over four chunks relative to native",
            "value": 0.784,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > record > BigRecord",
            "value": 136.538,
            "range": "±3.9%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > record > BigRecord relative to native",
            "value": 0.797,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > record > plain object",
            "value": 173.257,
            "range": "±3.2%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > set > native Set",
            "value": 1.588,
            "range": "±16.3%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > set > BigSet",
            "value": 1.715,
            "range": "±11.5%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > set > BigSet relative to native",
            "value": 1.129,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over values > set > BigSet over four chunks",
            "value": 1.772,
            "range": "±13.7%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > set > BigSet over four chunks relative to native",
            "value": 1.109,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over values > map > native Map",
            "value": 1.578,
            "range": "±15.0%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > map > BigMap",
            "value": 1.726,
            "range": "±7.9%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > map > BigMap relative to native",
            "value": 1.103,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over values > map > BigMap over four chunks",
            "value": 1.81,
            "range": "±10.7%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > map > BigMap over four chunks relative to native",
            "value": 1.123,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over values > record > BigRecord over four chunks",
            "value": 17.349,
            "range": "±0.4%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > record > BigRecord over four chunks relative to native",
            "value": 0.498,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over values > record > BigRecord",
            "value": 20.736,
            "range": "±1.2%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > record > BigRecord relative to native",
            "value": 0.592,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over values > record > plain object",
            "value": 34.728,
            "range": "±1.0%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > set > BigSet over four chunks",
            "value": 2.001,
            "range": "±1.2%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > set > BigSet over four chunks relative to native",
            "value": 0.422,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over destructured entries > set > BigSet",
            "value": 2.891,
            "range": "±27.1%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > set > BigSet relative to native",
            "value": 0.601,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over destructured entries > set > native Set",
            "value": 4.839,
            "range": "±17.4%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > map > BigMap over four chunks",
            "value": 2.073,
            "range": "±1.2%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > map > BigMap over four chunks relative to native",
            "value": 0.448,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over destructured entries > map > BigMap",
            "value": 2.858,
            "range": "±27.5%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > map > BigMap relative to native",
            "value": 0.635,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over destructured entries > map > native Map",
            "value": 4.61,
            "range": "±14.8%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > record > BigRecord over four chunks",
            "value": 18.423,
            "range": "±0.3%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > record > BigRecord over four chunks relative to native",
            "value": 0.45,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over destructured entries > record > BigRecord",
            "value": 21.804,
            "range": "±2.5%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > record > BigRecord relative to native",
            "value": 0.533,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over destructured entries > record > plain object",
            "value": 40.683,
            "range": "±1.4%",
            "unit": "ms"
          },
          {
            "name": "100k keys, forEach > set > native Set",
            "value": 2.252,
            "range": "±3.9%",
            "unit": "ms"
          },
          {
            "name": "100k keys, forEach > set > BigSet over four chunks",
            "value": 2.695,
            "range": "±1.9%",
            "unit": "ms"
          },
          {
            "name": "100k keys, forEach > set > BigSet over four chunks relative to native",
            "value": 1.214,
            "unit": "× native"
          },
          {
            "name": "100k keys, forEach > set > BigSet",
            "value": 2.732,
            "range": "±2.0%",
            "unit": "ms"
          },
          {
            "name": "100k keys, forEach > set > BigSet relative to native",
            "value": 1.217,
            "unit": "× native"
          },
          {
            "name": "100k keys, forEach > map > native Map",
            "value": 2.369,
            "range": "±2.7%",
            "unit": "ms"
          },
          {
            "name": "100k keys, forEach > map > BigMap",
            "value": 2.773,
            "range": "±1.6%",
            "unit": "ms"
          },
          {
            "name": "100k keys, forEach > map > BigMap relative to native",
            "value": 1.177,
            "unit": "× native"
          },
          {
            "name": "100k keys, forEach > map > BigMap over four chunks",
            "value": 2.776,
            "range": "±2.8%",
            "unit": "ms"
          },
          {
            "name": "100k keys, forEach > map > BigMap over four chunks relative to native",
            "value": 1.191,
            "unit": "× native"
          },
          {
            "name": "8 keys, for...of over values 100k times > set > native Set",
            "value": 6.978,
            "range": "±14.1%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > set > BigSet",
            "value": 40.473,
            "range": "±0.8%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > set > BigSet relative to native",
            "value": 5.951,
            "unit": "× native"
          },
          {
            "name": "8 keys, for...of over values 100k times > set > BigSet over four chunks",
            "value": 116.324,
            "range": "±0.2%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > set > BigSet over four chunks relative to native",
            "value": 16.556,
            "unit": "× native"
          },
          {
            "name": "8 keys, for...of over values 100k times > map > native Map",
            "value": 7.274,
            "range": "±14.1%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > map > BigMap",
            "value": 41.574,
            "range": "±1.1%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > map > BigMap relative to native",
            "value": 5.692,
            "unit": "× native"
          },
          {
            "name": "8 keys, for...of over values 100k times > map > BigMap over four chunks",
            "value": 117.811,
            "range": "±0.2%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > map > BigMap over four chunks relative to native",
            "value": 16.068,
            "unit": "× native"
          },
          {
            "name": "8 keys, for...of over values 100k times > record > plain object",
            "value": 15.629,
            "range": "±5.2%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > record > BigRecord",
            "value": 79.007,
            "range": "±1.3%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > record > BigRecord relative to native",
            "value": 5.101,
            "unit": "× native"
          },
          {
            "name": "8 keys, for...of over values 100k times > record > BigRecord over four chunks",
            "value": 205.932,
            "range": "±0.1%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > record > BigRecord over four chunks relative to native",
            "value": 13.184,
            "unit": "× native"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jitse@reedonk8.be",
            "name": "Jitse De Smet",
            "username": "jitsedesmet"
          },
          "committer": {
            "email": "jitse@reedonk8.be",
            "name": "Jitse De Smet",
            "username": "jitsedesmet"
          },
          "distinct": true,
          "id": "297cde2e03645a664791f3c6746d330238a98882",
          "message": "Bump to release version v1.1.0",
          "timestamp": "2026-12-07T13:51:36+01:00",
          "tree_id": "f68184d8c0509b752ff4f4adc2c9418490189112",
          "url": "https://github.com/comunica/big-collections/commit/297cde2e03645a664791f3c6746d330238a98882"
        },
        "date": 1796648435544,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "1k keys, looked up 100 times > set > native Set",
            "value": 1.781,
            "range": "±1.0%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet",
            "value": 1.954,
            "range": "±0.8%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet relative to native",
            "value": 1.051,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet over four chunks",
            "value": 9.048,
            "range": "±0.2%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > set > BigSet over four chunks relative to native",
            "value": 4.848,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > map > native Map",
            "value": 1.991,
            "range": "±1.3%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap",
            "value": 2.294,
            "range": "±0.9%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap relative to native",
            "value": 1.136,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap over four chunks",
            "value": 9.604,
            "range": "±0.2%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > map > BigMap over four chunks relative to native",
            "value": 4.734,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord",
            "value": 2.349,
            "range": "±0.9%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord relative to native",
            "value": 0.798,
            "unit": "× native"
          },
          {
            "name": "1k keys, looked up 100 times > record > plain object",
            "value": 2.841,
            "range": "±2.2%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord over four chunks",
            "value": 10.8,
            "range": "±0.2%",
            "unit": "ms"
          },
          {
            "name": "1k keys, looked up 100 times > record > BigRecord over four chunks relative to native",
            "value": 3.672,
            "unit": "× native"
          },
          {
            "name": "100k keys > set > BigSet",
            "value": 77.207,
            "range": "±4.3%",
            "unit": "ms"
          },
          {
            "name": "100k keys > set > BigSet relative to native",
            "value": 0.956,
            "unit": "× native"
          },
          {
            "name": "100k keys > set > native Set",
            "value": 80.482,
            "range": "±3.2%",
            "unit": "ms"
          },
          {
            "name": "100k keys > set > BigSet over four chunks",
            "value": 90.808,
            "range": "±1.1%",
            "unit": "ms"
          },
          {
            "name": "100k keys > set > BigSet over four chunks relative to native",
            "value": 1.13,
            "unit": "× native"
          },
          {
            "name": "100k keys > map > BigMap",
            "value": 80.194,
            "range": "±3.8%",
            "unit": "ms"
          },
          {
            "name": "100k keys > map > BigMap relative to native",
            "value": 0.927,
            "unit": "× native"
          },
          {
            "name": "100k keys > map > native Map",
            "value": 86.716,
            "range": "±3.5%",
            "unit": "ms"
          },
          {
            "name": "100k keys > map > BigMap over four chunks",
            "value": 96.278,
            "range": "±0.9%",
            "unit": "ms"
          },
          {
            "name": "100k keys > map > BigMap over four chunks relative to native",
            "value": 1.098,
            "unit": "× native"
          },
          {
            "name": "100k keys > record > BigRecord",
            "value": 88.317,
            "range": "±3.6%",
            "unit": "ms"
          },
          {
            "name": "100k keys > record > BigRecord relative to native",
            "value": 0.913,
            "unit": "× native"
          },
          {
            "name": "100k keys > record > plain object",
            "value": 96.674,
            "range": "±2.4%",
            "unit": "ms"
          },
          {
            "name": "100k keys > record > BigRecord over four chunks",
            "value": 100.325,
            "range": "±1.0%",
            "unit": "ms"
          },
          {
            "name": "100k keys > record > BigRecord over four chunks relative to native",
            "value": 1.065,
            "unit": "× native"
          },
          {
            "name": "1M keys > set > native Set",
            "value": 1419.488,
            "range": "±4.1%",
            "unit": "ms"
          },
          {
            "name": "1M keys > set > BigSet",
            "value": 1469.034,
            "range": "±5.8%",
            "unit": "ms"
          },
          {
            "name": "1M keys > set > BigSet relative to native",
            "value": 1.034,
            "unit": "× native"
          },
          {
            "name": "1M keys > set > BigSet over four chunks",
            "value": 1524.484,
            "range": "±1.8%",
            "unit": "ms"
          },
          {
            "name": "1M keys > set > BigSet over four chunks relative to native",
            "value": 1.094,
            "unit": "× native"
          },
          {
            "name": "1M keys > map > BigMap",
            "value": 1509.748,
            "range": "±7.1%",
            "unit": "ms"
          },
          {
            "name": "1M keys > map > BigMap relative to native",
            "value": 0.987,
            "unit": "× native"
          },
          {
            "name": "1M keys > map > native Map",
            "value": 1525.207,
            "range": "±7.3%",
            "unit": "ms"
          },
          {
            "name": "1M keys > map > BigMap over four chunks",
            "value": 1644.825,
            "range": "±2.8%",
            "unit": "ms"
          },
          {
            "name": "1M keys > map > BigMap over four chunks relative to native",
            "value": 1.121,
            "unit": "× native"
          },
          {
            "name": "1M keys > record > BigRecord",
            "value": 1430.476,
            "range": "±2.5%",
            "unit": "ms"
          },
          {
            "name": "1M keys > record > BigRecord relative to native",
            "value": 0.954,
            "unit": "× native"
          },
          {
            "name": "1M keys > record > plain object",
            "value": 1492.569,
            "range": "±3.5%",
            "unit": "ms"
          },
          {
            "name": "1M keys > record > BigRecord over four chunks",
            "value": 2023.776,
            "range": "±2.6%",
            "unit": "ms"
          },
          {
            "name": "1M keys > record > BigRecord over four chunks relative to native",
            "value": 1.327,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > set > BigSet over four chunks",
            "value": 69.223,
            "range": "±1.1%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > set > BigSet over four chunks relative to native",
            "value": 0.959,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > set > BigSet",
            "value": 70.696,
            "range": "±3.5%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > set > BigSet relative to native",
            "value": 0.973,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > set > native Set",
            "value": 72.399,
            "range": "±3.3%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > map > BigMap over four chunks",
            "value": 76.445,
            "range": "±1.3%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > map > BigMap over four chunks relative to native",
            "value": 0.924,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > map > BigMap",
            "value": 78.441,
            "range": "±4.5%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > map > BigMap relative to native",
            "value": 0.941,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > map > native Map",
            "value": 84.793,
            "range": "±5.0%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > record > BigRecord over four chunks",
            "value": 100.798,
            "range": "±1.1%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > record > BigRecord over four chunks relative to native",
            "value": 0.764,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > record > BigRecord",
            "value": 100.779,
            "range": "±4.2%",
            "unit": "ms"
          },
          {
            "name": "100k keys, iterated and deleted > record > BigRecord relative to native",
            "value": 0.774,
            "unit": "× native"
          },
          {
            "name": "100k keys, iterated and deleted > record > plain object",
            "value": 130.011,
            "range": "±3.7%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > set > native Set",
            "value": 1.262,
            "range": "±13.4%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > set > BigSet",
            "value": 1.507,
            "range": "±7.8%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > set > BigSet relative to native",
            "value": 1.176,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over values > set > BigSet over four chunks",
            "value": 1.568,
            "range": "±9.6%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > set > BigSet over four chunks relative to native",
            "value": 1.203,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over values > map > native Map",
            "value": 1.506,
            "range": "±13.1%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > map > BigMap over four chunks",
            "value": 1.572,
            "range": "±8.5%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > map > BigMap over four chunks relative to native",
            "value": 1.122,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over values > map > BigMap",
            "value": 1.676,
            "range": "±8.7%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > map > BigMap relative to native",
            "value": 1.104,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over values > record > BigRecord over four chunks",
            "value": 13.398,
            "range": "±0.3%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > record > BigRecord over four chunks relative to native",
            "value": 0.503,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over values > record > BigRecord",
            "value": 16.304,
            "range": "±1.5%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over values > record > BigRecord relative to native",
            "value": 0.612,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over values > record > plain object",
            "value": 26.883,
            "range": "±0.9%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > set > native Set",
            "value": 2.989,
            "range": "±13.9%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > set > BigSet over four chunks",
            "value": 1.698,
            "range": "±1.5%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > set > BigSet over four chunks relative to native",
            "value": 0.87,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over destructured entries > set > BigSet",
            "value": 2.265,
            "range": "±23.4%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > set > BigSet relative to native",
            "value": 1.025,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over destructured entries > map > native Map",
            "value": 3.14,
            "range": "±15.9%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > map > BigMap",
            "value": 2.435,
            "range": "±32.9%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > map > BigMap relative to native",
            "value": 0.949,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over destructured entries > map > BigMap over four chunks",
            "value": 1.778,
            "range": "±0.9%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > map > BigMap over four chunks relative to native",
            "value": 0.918,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over destructured entries > record > BigRecord over four chunks",
            "value": 14.18,
            "range": "±0.4%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > record > BigRecord over four chunks relative to native",
            "value": 0.538,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over destructured entries > record > BigRecord",
            "value": 17.005,
            "range": "±1.8%",
            "unit": "ms"
          },
          {
            "name": "100k keys, for...of over destructured entries > record > BigRecord relative to native",
            "value": 0.606,
            "unit": "× native"
          },
          {
            "name": "100k keys, for...of over destructured entries > record > plain object",
            "value": 29.532,
            "range": "±1.5%",
            "unit": "ms"
          },
          {
            "name": "100k keys, forEach > set > native Set",
            "value": 1.722,
            "range": "±2.0%",
            "unit": "ms"
          },
          {
            "name": "100k keys, forEach > set > BigSet",
            "value": 2.067,
            "range": "±1.5%",
            "unit": "ms"
          },
          {
            "name": "100k keys, forEach > set > BigSet relative to native",
            "value": 1.174,
            "unit": "× native"
          },
          {
            "name": "100k keys, forEach > set > BigSet over four chunks",
            "value": 2.091,
            "range": "±1.6%",
            "unit": "ms"
          },
          {
            "name": "100k keys, forEach > set > BigSet over four chunks relative to native",
            "value": 1.187,
            "unit": "× native"
          },
          {
            "name": "100k keys, forEach > map > native Map",
            "value": 1.82,
            "range": "±1.9%",
            "unit": "ms"
          },
          {
            "name": "100k keys, forEach > map > BigMap over four chunks",
            "value": 2.104,
            "range": "±1.5%",
            "unit": "ms"
          },
          {
            "name": "100k keys, forEach > map > BigMap over four chunks relative to native",
            "value": 1.115,
            "unit": "× native"
          },
          {
            "name": "100k keys, forEach > map > BigMap",
            "value": 2.101,
            "range": "±1.4%",
            "unit": "ms"
          },
          {
            "name": "100k keys, forEach > map > BigMap relative to native",
            "value": 1.126,
            "unit": "× native"
          },
          {
            "name": "8 keys, for...of over values 100k times > set > native Set",
            "value": 5.395,
            "range": "±14.0%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > set > BigSet",
            "value": 29.165,
            "range": "±1.8%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > set > BigSet relative to native",
            "value": 5.718,
            "unit": "× native"
          },
          {
            "name": "8 keys, for...of over values 100k times > set > BigSet over four chunks",
            "value": 85.735,
            "range": "±0.1%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > set > BigSet over four chunks relative to native",
            "value": 15.857,
            "unit": "× native"
          },
          {
            "name": "8 keys, for...of over values 100k times > map > native Map",
            "value": 5.26,
            "range": "±14.0%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > map > BigMap",
            "value": 29.807,
            "range": "±1.4%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > map > BigMap relative to native",
            "value": 5.853,
            "unit": "× native"
          },
          {
            "name": "8 keys, for...of over values 100k times > map > BigMap over four chunks",
            "value": 86.477,
            "range": "±1.1%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > map > BigMap over four chunks relative to native",
            "value": 16.495,
            "unit": "× native"
          },
          {
            "name": "8 keys, for...of over values 100k times > record > plain object",
            "value": 11.588,
            "range": "±5.5%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > record > BigRecord",
            "value": 55.557,
            "range": "±0.9%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > record > BigRecord relative to native",
            "value": 4.827,
            "unit": "× native"
          },
          {
            "name": "8 keys, for...of over values 100k times > record > BigRecord over four chunks",
            "value": 144.531,
            "range": "±0.3%",
            "unit": "ms"
          },
          {
            "name": "8 keys, for...of over values 100k times > record > BigRecord over four chunks relative to native",
            "value": 12.347,
            "unit": "× native"
          }
        ]
      }
    ]
  }
}