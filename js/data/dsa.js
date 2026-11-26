/* LearnVerse content: Dsa (see js/data/_base.js for the field guide) */
(function () {
  const { ch, yt, link, lc, R, finish } = LV.dataHelpers;

  const category =
  {
    id: "dsa",
    name: "Data Structures & Algorithms",
    short: "DSA",
    icon: "🌳",
    accent: "#6366f1",
    tagline: "Think in structures, solve in steps.",
    topics: [
      {
        id: "arrays",
        title: "Arrays",
        level: "Beginner",
        duration: "1 week",
        summary: "The most basic data structure, and the patterns that solve most array problems.",
        explanation: "An array stores items one after another in memory, so you can jump to any position instantly using its index. That makes reading an element O(1), but inserting or deleting in the middle is O(n) because other elements must shift. Most array problems are solved with a few reusable patterns. Two pointers move from both ends or at different speeds, sliding windows track a moving range, and prefix sums let you answer range questions quickly. Mastering arrays first makes every other data structure easier to learn.",
        keyPoints: [
          "Index access is O(1); insert/delete in the middle is O(n).",
          "Two pointers turn many O(n²) brute-force solutions into O(n).",
          "Sliding window handles “longest/shortest subarray with…” problems.",
          "Prefix sums answer range-sum queries in O(1) after O(n) setup.",
          "Sorting first often makes a problem much simpler.",
        ],
        roadmap: [
          { step: "Big-O basics", detail: "Learn to estimate time and space complexity of loops." },
          { step: "Array operations", detail: "Traverse, insert, delete, reverse and rotate arrays." },
          { step: "Two pointers", detail: "Pair sum, remove duplicates, container with most water." },
          { step: "Sliding window & prefix sums", detail: "Max subarray sum, longest substring patterns, range sums." },
          { step: "Practise", detail: "Solve 20–30 easy/medium array problems on a coding platform." },
        ],
        resources: [
          ch("takeuforward", "Structured DSA sheet with detailed array problem videos."),
          ch("neetcode", "Clear solutions to popular interview array problems."),
          ch("apnacollege", "Beginner-friendly DSA lectures in Hindi and English."),
        ],
        youtubeSearch: yt("arrays data structure"),
      },
      {
        id: "strings",
        title: "Strings",
        level: "Beginner",
        duration: "1 week",
        summary: "Work with text efficiently: reversing, matching, counting and palindromes.",
        explanation: "A string is a sequence of characters, and in many languages it behaves like an array you can't change (immutable). Common tasks include reversing, checking palindromes, counting characters and finding substrings. Because strings are immutable in languages like Java and Python, building one by repeated concatenation can be slow, so use a builder or list instead. Many string problems reuse array patterns such as two pointers and sliding windows, plus hash maps for counting characters. Advanced algorithms like KMP find patterns in linear time.",
        keyPoints: [
          "Strings are immutable in Java and Python: use StringBuilder or a list to build them.",
          "Character frequency counting solves anagram and permutation problems.",
          "Two pointers check palindromes and reverse in place.",
          "Sliding window finds the longest substring without repeating characters.",
          "KMP and Rabin-Karp search for patterns faster than brute force.",
        ],
        roadmap: [
          { step: "String basics", detail: "Indexing, slicing, immutability and common built-in methods." },
          { step: "Counting problems", detail: "Anagrams, first unique character, character frequency." },
          { step: "Two pointers & windows", detail: "Palindromes, reverse words, longest substring problems." },
          { step: "Pattern matching", detail: "Learn KMP and Rabin-Karp string searching." },
          { step: "Practise", detail: "Solve 15–20 string problems of increasing difficulty." },
        ],
        resources: [
          ch("takeuforward", "Step-by-step string problem explanations."),
          ch("neetcode", "Popular string interview problems solved clearly."),
          ch("abdulbari", "Detailed lectures on string-matching algorithms like KMP."),
        ],
        youtubeSearch: yt("strings data structures and algorithms"),
      },
      {
        id: "linked-lists",
        title: "Linked Lists",
        level: "Beginner",
        duration: "1 week",
        summary: "Chains of nodes connected by pointers, and the tricks for manipulating them.",
        explanation: "A linked list is a chain of nodes where each node stores a value and a pointer to the next node. Unlike arrays, linked lists don't need one continuous block of memory, so inserting or removing a node is O(1) once you're at the right place. The trade-off is that you can't jump to an index; you have to walk from the head, which is O(n). Doubly linked lists also point backwards, and circular lists loop back to the start. Pointer manipulation problems here, like reversing a list, are excellent practice for careful thinking.",
        keyPoints: [
          "Each node holds data plus a pointer to the next node.",
          "Insert/delete is O(1) at a known position; search is O(n).",
          "Fast and slow pointers find the middle and detect cycles.",
          "A dummy head node simplifies edge cases.",
          "Draw the pointers on paper before writing code.",
        ],
        roadmap: [
          { step: "Build one yourself", detail: "Implement a singly linked list with insert, delete and print." },
          { step: "Classic problems", detail: "Reverse a list, find the middle, merge two sorted lists." },
          { step: "Fast & slow pointers", detail: "Detect a cycle and find where it starts." },
          { step: "Doubly linked lists", detail: "Implement one and use it to build an LRU cache." },
          { step: "Practise", detail: "Solve 15 linked list problems, drawing each one first." },
        ],
        resources: [
          ch("takeuforward", "Complete linked list series from basics to hard problems."),
          ch("apnacollege", "Beginner-friendly linked list lectures with code."),
          ch("fiset", "Animated explanations of how linked lists work."),
        ],
        youtubeSearch: yt("linked list data structure"),
      },
      {
        id: "stacks-queues",
        title: "Stacks & Queues",
        level: "Beginner",
        duration: "1 week",
        summary: "Last-in-first-out and first-in-first-out: simple structures with powerful uses.",
        explanation: "A stack works like a pile of plates: the last item you put on is the first one you take off (LIFO). A queue works like a line at a shop: the first item in is the first one out (FIFO). Stacks are used for undo features, matching brackets, evaluating expressions and keeping track of function calls. Queues are used for scheduling tasks and for breadth-first search in trees and graphs. A special pattern called the monotonic stack solves “next greater element” style problems in linear time.",
        keyPoints: [
          "Stack = LIFO: push and pop from the top in O(1).",
          "Queue = FIFO: add at the back, remove from the front in O(1).",
          "A deque allows adding and removing at both ends.",
          "Monotonic stacks solve next-greater and histogram problems in O(n).",
          "Queues power breadth-first search (BFS).",
        ],
        roadmap: [
          { step: "Implement both", detail: "Build a stack and a queue using arrays and linked lists." },
          { step: "Stack problems", detail: "Valid parentheses, min stack, evaluate postfix expressions." },
          { step: "Queue problems", detail: "Implement a queue using stacks; sliding window maximum with a deque." },
          { step: "Monotonic stack", detail: "Next greater element, daily temperatures, largest rectangle." },
          { step: "Practise", detail: "Solve 15 stack and queue problems." },
        ],
        resources: [
          ch("takeuforward", "In-depth stack and queue problem playlists."),
          ch("fiset", "Clear animated explanations of stacks and queues."),
          ch("neetcode", "Interview problems using stacks, solved step by step."),
        ],
        youtubeSearch: yt("stacks and queues data structure"),
      },
      {
        id: "hashing",
        title: "Hashing",
        level: "Beginner",
        duration: "1 week",
        summary: "Hash maps and sets: constant-time lookup that speeds up almost everything.",
        explanation: "Hashing uses a hash function to turn a key, such as a name or number, into an index in an array. This lets hash maps and hash sets insert, find and delete items in O(1) time on average. When two keys land on the same index, it's called a collision, and it's handled by chaining items in a list or by finding another open slot. Whenever a problem asks “have I seen this before?” or “how many times does this appear?”, a hash map is usually the answer. It's one of the most useful tools in coding interviews.",
        keyPoints: [
          "Average O(1) insert, lookup and delete; O(n) in the worst case.",
          "Use a set to check existence; use a map to count or store values.",
          "Collisions are handled by chaining or open addressing.",
          "Hashing trades extra memory for speed.",
          "Classic problems: Two Sum, group anagrams, longest consecutive sequence.",
        ],
        roadmap: [
          { step: "How hashing works", detail: "Hash functions, buckets, collisions and load factor." },
          { step: "Use built-in maps", detail: "Learn your language's HashMap/dict and HashSet/set." },
          { step: "Counting problems", detail: "Frequency counts, first unique element, majority element." },
          { step: "Lookup problems", detail: "Two Sum, subarray sum equals K, longest consecutive sequence." },
          { step: "Practise", detail: "Solve 15–20 hashing problems." },
        ],
        resources: [
          ch("neetcode", "Clear solutions to the most common hashing problems."),
          ch("fiset", "Detailed explanation of how hash tables work inside."),
          ch("abdulbari", "Lectures on hashing techniques and collision handling."),
        ],
        youtubeSearch: yt("hashing data structure"),
      },
      {
        id: "recursion-backtracking",
        title: "Recursion & Backtracking",
        level: "Intermediate",
        duration: "2 weeks",
        summary: "Solve problems by solving smaller versions of themselves, and undo choices that don't work.",
        explanation: "Recursion is when a function calls itself to solve a smaller version of the same problem. Every recursive function needs a base case, where it stops, and a recursive case, where it calls itself on a smaller input. Backtracking builds on recursion to explore every possible choice: you make a choice, go deeper, and if it doesn't lead to a solution you undo it and try the next one. This is how you generate all subsets or permutations, or solve puzzles like N-Queens and Sudoku. Recursion is also the foundation for trees, graphs and dynamic programming.",
        keyPoints: [
          "Every recursion needs a base case and a step towards it.",
          "Each call is stored on the call stack; too deep causes stack overflow.",
          "Draw a recursion tree to understand what's happening.",
          "Backtracking = choose → explore → un-choose.",
          "Prune branches early to avoid exploring hopeless paths.",
        ],
        roadmap: [
          { step: "Recursion basics", detail: "Factorial, Fibonacci, sum of digits, printing patterns." },
          { step: "Recursion on arrays & strings", detail: "Reverse a string, check palindrome, binary search recursively." },
          { step: "Subsets and permutations", detail: "Generate all subsets, permutations and combinations." },
          { step: "Classic backtracking", detail: "N-Queens, Sudoku solver, word search, rat in a maze." },
          { step: "Practise", detail: "Solve 15 recursion and backtracking problems." },
        ],
        resources: [
          ch("takeuforward", "A complete, popular recursion and backtracking series."),
          ch("apnacollege", "Beginner-friendly recursion lectures with dry runs."),
          ch("neetcode", "Backtracking interview problems explained visually."),
        ],
        youtubeSearch: yt("recursion and backtracking"),
      },
      {
        id: "sorting-searching",
        title: "Sorting & Searching",
        level: "Beginner",
        duration: "2 weeks",
        summary: "Put data in order and find things fast, from bubble sort to binary search.",
        explanation: "Sorting puts items in order, and searching finds an item. Simple sorts like bubble, selection and insertion sort are easy to understand but take O(n²) time. Faster sorts like merge sort and quick sort use divide-and-conquer to reach O(n log n). Binary search finds an item in a sorted array in O(log n) by repeatedly halving the search range. Binary search is also a powerful pattern on its own: you can use it on the answer itself to solve many optimisation problems.",
        keyPoints: [
          "Bubble, selection and insertion sort are O(n²).",
          "Merge sort is O(n log n) and stable; quick sort is O(n log n) on average.",
          "Binary search needs sorted data and runs in O(log n).",
          "“Binary search on the answer” solves many min/max problems.",
          "Most languages' built-in sort is O(n log n): use it in real code.",
        ],
        roadmap: [
          { step: "Simple sorts", detail: "Implement bubble, selection and insertion sort and trace them by hand." },
          { step: "Divide-and-conquer sorts", detail: "Implement merge sort and quick sort; understand their complexity." },
          { step: "Binary search", detail: "Classic binary search, first/last occurrence, search in rotated array." },
          { step: "Binary search on answers", detail: "Koko eating bananas, book allocation, aggressive cows." },
          { step: "Practise", detail: "Solve 15–20 sorting and binary search problems." },
        ],
        resources: [
          ch("abdulbari", "Detailed, classic lectures on sorting algorithms."),
          ch("apnacollege", "Beginner-friendly sorting and searching lectures."),
          ch("takeuforward", "A thorough binary search problem series."),
        ],
        youtubeSearch: yt("sorting and searching algorithms"),
      },
      {
        id: "trees",
        title: "Trees",
        level: "Intermediate",
        duration: "2 weeks",
        summary: "Hierarchical data structures, and the traversals behind nearly every tree problem.",
        explanation: "A tree is a set of nodes connected by edges with no loops, starting from a single root node. Each node can have children, and nodes with no children are called leaves. In a binary tree, every node has at most two children: left and right. You visit tree nodes with traversals: depth-first (pre-order, in-order, post-order) usually uses recursion, while level-order (breadth-first) uses a queue. Most tree problems are solved by asking the same question of the left and right subtrees and combining the answers.",
        keyPoints: [
          "Key terms: root, parent, child, leaf, height and depth.",
          "DFS traversals: pre-order, in-order, post-order.",
          "BFS (level-order) traversal uses a queue.",
          "Most tree problems are recursive: solve left, solve right, combine.",
          "Height, diameter and lowest common ancestor are classic problems.",
        ],
        roadmap: [
          { step: "Tree basics", detail: "Terminology and building a binary tree from nodes." },
          { step: "Traversals", detail: "Implement all four traversals recursively and iteratively." },
          { step: "Classic problems", detail: "Height, diameter, balanced check, symmetric tree." },
          { step: "Views and paths", detail: "Left/right/top view, root-to-leaf paths, lowest common ancestor." },
          { step: "Practise", detail: "Solve 20 tree problems before moving on to BSTs." },
        ],
        resources: [
          ch("takeuforward", "A complete binary tree series from basics to hard."),
          ch("fiset", "Animated explanations of tree concepts."),
          ch("abdulbari", "Detailed lectures on trees and their properties."),
        ],
        youtubeSearch: yt("binary tree data structure"),
      },
      {
        id: "bst",
        title: "Binary Search Trees",
        level: "Intermediate",
        duration: "1 week",
        summary: "Trees that keep data sorted, so search, insert and delete are fast.",
        explanation: "A binary search tree (BST) is a binary tree with one rule: every value in a node's left subtree is smaller than the node, and every value in its right subtree is larger. This rule lets you search like binary search, going left or right at each step, so operations take O(log n) on a balanced tree. If you insert values in sorted order, though, the tree becomes a long chain and operations slow down to O(n). Self-balancing trees like AVL and Red-Black trees fix this automatically. An in-order traversal of a BST always visits the values in sorted order.",
        keyPoints: [
          "Left < node < right, for every node.",
          "Search, insert and delete are O(h), where h is the tree's height.",
          "Balanced: h ≈ log n. Unbalanced worst case: h = n.",
          "In-order traversal returns sorted values.",
          "AVL and Red-Black trees keep themselves balanced.",
        ],
        roadmap: [
          { step: "BST property", detail: "Understand the ordering rule and why it enables fast search." },
          { step: "Core operations", detail: "Implement search, insert and delete (all three delete cases)." },
          { step: "Validation & order", detail: "Validate a BST, find the k-th smallest, floor and ceil." },
          { step: "Balanced trees", detail: "Learn AVL rotations at a conceptual level." },
          { step: "Practise", detail: "Solve 10–15 BST problems." },
        ],
        resources: [
          ch("abdulbari", "Very clear lectures on BSTs and AVL rotations."),
          ch("takeuforward", "BST problem series with step-by-step solutions."),
          ch("fiset", "Animated BST insertion and deletion."),
        ],
        youtubeSearch: yt("binary search tree"),
      },
      {
        id: "heaps",
        title: "Heaps",
        level: "Intermediate",
        duration: "1 week",
        summary: "Priority queues: always get the smallest or largest item instantly.",
        explanation: "A heap is a complete binary tree where every parent is smaller than its children (a min-heap) or larger than them (a max-heap). This means the smallest or largest item is always at the top, ready in O(1). Adding or removing an item takes O(log n), because the heap only needs to fix one path from top to bottom. Heaps are usually stored in a simple array, where the children of index i sit at 2i+1 and 2i+2. They're used in priority queues, heap sort, Dijkstra's algorithm and “top K” problems.",
        keyPoints: [
          "Min-heap: parent ≤ children. Max-heap: parent ≥ children.",
          "Peek is O(1); insert and remove are O(log n).",
          "Stored as an array: children of i are 2i+1 and 2i+2.",
          "Building a heap from an array takes O(n).",
          "Top-K problems: keep a heap of size K.",
        ],
        roadmap: [
          { step: "Heap structure", detail: "Complete binary trees and array representation." },
          { step: "Implement a heap", detail: "Write insert (sift up) and remove (sift down) yourself." },
          { step: "Use built-in heaps", detail: "PriorityQueue in Java, heapq in Python, priority_queue in C++." },
          { step: "Classic problems", detail: "K-th largest element, merge K sorted lists, median of a stream." },
          { step: "Heap sort", detail: "Implement heap sort and compare it with merge sort." },
        ],
        resources: [
          ch("abdulbari", "Clear lectures on heaps and heap sort."),
          ch("fiset", "Animated priority queue and heap explanations."),
          ch("neetcode", "Popular heap interview problems solved step by step."),
        ],
        youtubeSearch: yt("heap data structure priority queue"),
      },
      {
        id: "graphs",
        title: "Graphs",
        level: "Advanced",
        duration: "3 weeks",
        summary: "Model networks of connections and find paths through them.",
        explanation: "A graph is a set of nodes (vertices) connected by edges, and it can model maps, social networks, computer networks and task dependencies. Edges can be directed or undirected, and weighted or unweighted. Graphs are usually stored as an adjacency list, which records each node's neighbours. The two basic ways to explore a graph are breadth-first search (BFS), which goes level by level, and depth-first search (DFS), which goes as deep as possible first. On top of these you'll learn shortest paths, cycle detection, topological sort and minimum spanning trees.",
        keyPoints: [
          "Adjacency lists are the usual way to store graphs.",
          "BFS finds shortest paths in unweighted graphs.",
          "DFS is used for cycle detection, connected components and topological sort.",
          "Dijkstra finds shortest paths with non-negative weights.",
          "Union-Find (disjoint set) efficiently tracks connected groups.",
        ],
        roadmap: [
          { step: "Represent graphs", detail: "Adjacency list and matrix; directed vs undirected." },
          { step: "BFS and DFS", detail: "Traversals, connected components, number of islands." },
          { step: "Cycles & ordering", detail: "Cycle detection and topological sort (Kahn's algorithm)." },
          { step: "Shortest paths", detail: "Dijkstra, Bellman-Ford and an introduction to Floyd-Warshall." },
          { step: "Advanced", detail: "Minimum spanning trees (Prim, Kruskal) and Union-Find." },
        ],
        resources: [
          ch("fiset", "An excellent, visual graph theory playlist."),
          ch("takeuforward", "A complete graph series for interviews."),
          ch("neetcode", "Graph interview problems explained clearly."),
        ],
        youtubeSearch: yt("graph data structure algorithms"),
      },
      {
        id: "dynamic-programming",
        title: "Dynamic Programming",
        level: "Advanced",
        duration: "4 weeks",
        summary: "Break a problem into overlapping sub-problems and never solve the same one twice.",
        explanation: "Dynamic programming (DP) is a way to solve problems that can be broken into smaller sub-problems that repeat. Instead of solving the same sub-problem again and again, you store each answer the first time and reuse it. You can write DP top-down, as recursion plus a memo table, or bottom-up, by filling a table from the smallest cases. The hardest part is defining the state, meaning exactly what dp[i] or dp[i][j] represents. The best way to learn is to start from a brute-force recursive solution and then add memoisation.",
        keyPoints: [
          "DP needs overlapping sub-problems and optimal substructure.",
          "Memoisation (top-down) = recursion + cache.",
          "Tabulation (bottom-up) fills a table iteratively.",
          "Define the state and the recurrence before coding.",
          "Many DP tables can be reduced to O(n) or O(1) space.",
        ],
        roadmap: [
          { step: "Recursion first", detail: "Write brute-force recursive solutions to Fibonacci and climbing stairs." },
          { step: "1-D DP", detail: "House robber, frog jump, coin change." },
          { step: "2-D DP", detail: "Grid paths, longest common subsequence, edit distance." },
          { step: "Knapsack patterns", detail: "0/1 knapsack, subset sum, unbounded knapsack." },
          { step: "Harder patterns", detail: "DP on strings, intervals (matrix chain) and stocks problems." },
        ],
        resources: [
          ch("takeuforward", "A very popular, complete DP series."),
          ch("abdulbari", "Classic lectures on DP algorithms and theory."),
          ch("neetcode", "DP interview problems with clear visual explanations."),
        ],
        youtubeSearch: yt("dynamic programming"),
      },
      {
        id: "two-pointers",
        title: "Two Pointers",
        level: "Beginner",
        duration: "1 week",
        summary: "Walk two indices through an array to turn O(n²) brute force into O(n).",
        explanation: "The two-pointer pattern uses two indices that move through an array or string according to a rule. In the opposite-ends version, one pointer starts at the left and one at the right, and they move inward, which is perfect for sorted arrays and palindromes. In the same-direction version, a slow pointer marks where to write and a fast pointer scans ahead, which is great for removing duplicates in place. Because each pointer moves at most n times, the whole scan is O(n) with O(1) extra space. Recognising when the input is sorted, or can be sorted, is the main clue that two pointers will work.",
        keyPoints: [
          "Opposite ends: move the pointer that can improve the answer.",
          "Same direction: slow pointer writes, fast pointer reads.",
          "Sorted input is the biggest hint.",
          "O(n) time and O(1) extra space.",
          "Sort first (O(n log n)) when order doesn't matter, as in 3Sum.",
        ],
        roadmap: [
          { step: "Opposite-end pointers", detail: "Valid Palindrome, Two Sum II, Container With Most Water." },
          { step: "Same-direction pointers", detail: "Remove Duplicates, Move Zeroes, Sort Colors." },
          { step: "Harder combinations", detail: "3Sum and Trapping Rain Water." },
        ],
        resources: [
          ch("neetcode", "Two-pointer problems explained visually."),
          ch("takeuforward", "Pattern-wise explanations in the A2Z sheet."),
          ch("kunal", "Clear intuition-first DSA lectures."),
        ],
        youtubeSearch: yt("two pointers technique"),
      },
      {
        id: "sliding-window",
        title: "Sliding Window",
        level: "Intermediate",
        duration: "1 week",
        summary: "Track a moving range over an array or string to answer 'longest/shortest subarray with…' in O(n).",
        explanation: "A sliding window is a range [left, right] that moves across an array or string. In a fixed-size window you add the new element on the right and remove the old one on the left each step, like computing a moving average. In a variable-size window you expand the right side until a condition breaks, then shrink the left side until it holds again. A hash map or counter usually tracks what's inside the window. Problems that ask for the longest, shortest or count of contiguous subarrays or substrings are classic sliding-window problems.",
        keyPoints: [
          "Fixed window: add right, remove left, every step.",
          "Variable window: expand right, shrink left while invalid.",
          "Keep window state in a counter or hash map.",
          "Each element enters and leaves once, so O(n).",
          "Works on contiguous ranges, not subsequences.",
        ],
        roadmap: [
          { step: "Fixed-size windows", detail: "Maximum Average Subarray, max sum of k elements." },
          { step: "Variable-size windows", detail: "Longest Substring Without Repeating Characters, Minimum Size Subarray Sum." },
          { step: "Windows with counters", detail: "Permutation in String, Character Replacement, Minimum Window Substring." },
        ],
        resources: [
          ch("neetcode", "Sliding window patterns, problem by problem."),
          ch("takeuforward", "Sliding window & two pointer playlist."),
          ch("kunal", "Intuition for window problems."),
        ],
        youtubeSearch: yt("sliding window technique"),
      },
      {
        id: "binary-search-patterns",
        title: "Binary Search Patterns",
        level: "Intermediate",
        duration: "2 weeks",
        summary: "Beyond 'find x': lower bounds, rotated arrays and binary search on the answer.",
        explanation: "Binary search works whenever you can split a search space into a 'no' half and a 'yes' half. Beyond finding a value in a sorted array, the most useful version finds a boundary, such as the first index where a[i] ≥ target (the lower bound). Rotated sorted arrays can still be searched by checking which half is sorted. The most powerful pattern is binary search on the answer: if you can check whether an answer x is feasible, and feasibility is monotonic, you can binary-search x itself. Writing one clean template and using it everywhere avoids off-by-one bugs.",
        keyPoints: [
          "Use one template: search [lo, hi) and shrink until lo == hi.",
          "Compute mid as lo + (hi - lo) / 2 to avoid overflow.",
          "Lower/upper bound find boundaries, not just values.",
          "Rotated arrays: one half is always sorted.",
          "Binary search on the answer needs a monotonic 'is x enough?' check.",
        ],
        roadmap: [
          { step: "Template & bounds", detail: "Binary Search, Search Insert Position, first and last position." },
          { step: "Rotated & 2D", detail: "Search in Rotated Sorted Array, Find Minimum, Search a 2D Matrix." },
          { step: "Search on the answer", detail: "Koko Eating Bananas, Ship Packages Within D Days." },
          { step: "Hard", detail: "Median of Two Sorted Arrays." },
        ],
        resources: [
          ch("takeuforward", "A complete binary search series, including search on answers."),
          ch("neetcode", "Binary search interview problems."),
          ch("kunal", "Binary search from first principles."),
        ],
        youtubeSearch: yt("binary search patterns"),
      },
      {
        id: "bit-manipulation",
        title: "Bit Manipulation",
        level: "Intermediate",
        duration: "1 week",
        summary: "Use AND, OR, XOR and shifts to solve problems in O(1) space with clever tricks.",
        explanation: "Bit manipulation works directly on the binary representation of numbers. The core operators are AND (&), OR (|), XOR (^), NOT (~) and the left and right shifts (<< and >>). A handful of identities solve many problems: x ^ x = 0 finds the unpaired number, n & (n - 1) clears the lowest set bit, and n & 1 tells you if a number is odd. Bitmasks can also represent subsets, where bit i says whether item i is included. These tricks are fast, use no extra memory and appear regularly in interviews.",
        keyPoints: [
          "x ^ x = 0 and x ^ 0 = x.",
          "n & (n - 1) removes the lowest set bit.",
          "n & 1 checks odd/even; 1 << i builds a mask.",
          "A power of two has exactly one set bit.",
          "Bitmasks represent subsets of up to ~20 items.",
        ],
        roadmap: [
          { step: "Operators & tricks", detail: "Binary representation, AND/OR/XOR/shifts, the key identities." },
          { step: "Classic problems", detail: "Single Number, Number of 1 Bits, Counting Bits, Missing Number." },
          { step: "Masks", detail: "Generate subsets with bitmasks; Sum of Two Integers." },
        ],
        resources: [
          ch("takeuforward", "Bit manipulation concepts and problems."),
          ch("kunal", "Bitwise operators explained in depth."),
          ch("neetcode", "Bit manipulation interview problems."),
        ],
        youtubeSearch: yt("bit manipulation tricks"),
      },
      {
        id: "tries",
        title: "Tries",
        level: "Advanced",
        duration: "1 week",
        summary: "Prefix trees for lightning-fast word lookups, autocomplete and prefix search.",
        explanation: "A trie (prefix tree) stores strings character by character, so words with a common prefix share a path from the root. Each node has children for the next possible characters and a flag that marks the end of a complete word. Inserting or searching a word takes O(length of the word), no matter how many words are stored. That makes tries ideal for autocomplete, spell checking and word games. A binary trie, built over the bits of numbers, also solves maximum-XOR problems.",
        keyPoints: [
          "Each edge is a character; shared prefixes share nodes.",
          "Insert and search are O(word length).",
          "An end-of-word flag separates 'app' from 'apple'.",
          "Great for autocomplete and prefix queries.",
          "Binary tries solve XOR problems.",
        ],
        roadmap: [
          { step: "Build a trie", detail: "Implement insert, search and startsWith." },
          { step: "Trie problems", detail: "Add and Search Words, Replace Words, Search Suggestions." },
          { step: "Advanced", detail: "Word Search II and Maximum XOR of Two Numbers." },
        ],
        resources: [
          ch("takeuforward", "Trie series from basics to hard problems."),
          ch("neetcode", "Trie interview problems."),
          ch("fiset", "Animated explanations of tree structures."),
        ],
        youtubeSearch: yt("trie data structure"),
      },
      {
        id: "greedy",
        title: "Greedy Algorithms",
        level: "Intermediate",
        duration: "1 week",
        summary: "Make the best local choice at each step, and learn to prove when that's enough.",
        explanation: "A greedy algorithm builds a solution step by step, always taking the choice that looks best right now and never undoing it. When it works, it's simple and fast, often just a sort followed by one pass. The catch is that greedy is only correct for problems with the greedy-choice property, so you should be able to argue why the local choice never hurts. Classic greedy problems include interval scheduling, jump game and assigning resources. If a greedy idea fails on a small counterexample, the problem probably needs dynamic programming instead.",
        keyPoints: [
          "Pick the locally best option and never look back.",
          "Often: sort by the right key, then scan once.",
          "Interval problems: sort by end time.",
          "Test your idea on small counterexamples.",
          "If greedy fails, try dynamic programming.",
        ],
        roadmap: [
          { step: "Simple greedy", detail: "Assign Cookies, Lemonade Change." },
          { step: "Reach & jumps", detail: "Jump Game I & II, Gas Station." },
          { step: "Intervals", detail: "Non-overlapping Intervals, Arrows to Burst Balloons, Partition Labels." },
        ],
        resources: [
          ch("takeuforward", "Greedy algorithms playlist."),
          ch("abdulbari", "Classic greedy algorithms with proofs."),
          ch("neetcode", "Greedy interview problems."),
        ],
        youtubeSearch: yt("greedy algorithms"),
      },
    ],
  };

  // Worked examples in three languages (shown on the Code tab)
  const CODE = {
    arrays: {
      title: "Kadane's algorithm: maximum subarray sum",
      cpp: `#include <vector>
#include <algorithm>
using namespace std;

// Largest sum of a contiguous subarray, O(n)
int maxSubArray(const vector<int>& nums) {
    int best = nums[0], cur = 0;
    for (int x : nums) {
        cur = max(x, cur + x);     // extend the run or start fresh
        best = max(best, cur);
    }
    return best;
}`,
      java: `// Largest sum of a contiguous subarray, O(n)
int maxSubArray(int[] nums) {
    int best = nums[0], cur = 0;
    for (int x : nums) {
        cur = Math.max(x, cur + x);   // extend the run or start fresh
        best = Math.max(best, cur);
    }
    return best;
}`,
      python: `# Largest sum of a contiguous subarray, O(n)
def max_sub_array(nums: list[int]) -> int:
    best, cur = nums[0], 0
    for x in nums:
        cur = max(x, cur + x)   # extend the run or start fresh
        best = max(best, cur)
    return best`,
    },
    strings: {
      title: "Valid anagram with character counts",
      cpp: `#include <string>
using namespace std;

// Same letters with the same counts, O(n). Assumes lowercase a–z.
bool isAnagram(const string& s, const string& t) {
    if (s.size() != t.size()) return false;
    int count[26] = {0};
    for (char c : s) count[c - 'a']++;
    for (char c : t) if (--count[c - 'a'] < 0) return false;
    return true;
}`,
      java: `// Same letters with the same counts, O(n). Assumes lowercase a–z.
boolean isAnagram(String s, String t) {
    if (s.length() != t.length()) return false;
    int[] count = new int[26];
    for (char c : s.toCharArray()) count[c - 'a']++;
    for (char c : t.toCharArray()) if (--count[c - 'a'] < 0) return false;
    return true;
}`,
      python: `from collections import Counter

# Same letters with the same counts, O(n)
def is_anagram(s: str, t: str) -> bool:
    return len(s) == len(t) and Counter(s) == Counter(t)`,
    },
    hashing: {
      title: "Two Sum with a hash map",
      cpp: `#include <vector>
#include <unordered_map>
using namespace std;

// One pass: remember each value's index, look up the complement. O(n)
vector<int> twoSum(const vector<int>& nums, int target) {
    unordered_map<int, int> seen;   // value -> index
    for (int i = 0; i < (int)nums.size(); i++) {
        auto it = seen.find(target - nums[i]);
        if (it != seen.end()) return {it->second, i};
        seen[nums[i]] = i;
    }
    return {};
}`,
      java: `// One pass: remember each value's index, look up the complement. O(n)
int[] twoSum(int[] nums, int target) {
    Map<Integer, Integer> seen = new HashMap<>();   // value -> index
    for (int i = 0; i < nums.length; i++) {
        Integer j = seen.get(target - nums[i]);
        if (j != null) return new int[]{j, i};
        seen.put(nums[i], i);
    }
    return new int[0];
}`,
      python: `# One pass: remember each value's index, look up the complement. O(n)
def two_sum(nums: list[int], target: int) -> list[int]:
    seen = {}  # value -> index
    for i, x in enumerate(nums):
        if target - x in seen:
            return [seen[target - x], i]
        seen[x] = i
    return []`,
    },
    "two-pointers": {
      title: "Two Sum II on a sorted array",
      cpp: `#include <vector>
using namespace std;

// Move the pointers inward depending on the sum. O(n) time, O(1) space
vector<int> twoSumSorted(const vector<int>& a, int target) {
    int l = 0, r = (int)a.size() - 1;
    while (l < r) {
        int sum = a[l] + a[r];
        if (sum == target) return {l, r};
        if (sum < target) l++;   // need a bigger sum
        else r--;                // need a smaller sum
    }
    return {};
}`,
      java: `// Move the pointers inward depending on the sum. O(n) time, O(1) space
int[] twoSumSorted(int[] a, int target) {
    int l = 0, r = a.length - 1;
    while (l < r) {
        int sum = a[l] + a[r];
        if (sum == target) return new int[]{l, r};
        if (sum < target) l++;   // need a bigger sum
        else r--;                // need a smaller sum
    }
    return new int[0];
}`,
      python: `# Move the pointers inward depending on the sum. O(n) time, O(1) space
def two_sum_sorted(a: list[int], target: int) -> list[int]:
    l, r = 0, len(a) - 1
    while l < r:
        total = a[l] + a[r]
        if total == target:
            return [l, r]
        if total < target:
            l += 1   # need a bigger sum
        else:
            r -= 1   # need a smaller sum
    return []`,
    },
    "sliding-window": {
      title: "Longest substring without repeating characters",
      cpp: `#include <string>
#include <unordered_map>
#include <algorithm>
using namespace std;

// Variable window: jump left past the previous copy of the character. O(n)
int lengthOfLongestSubstring(const string& s) {
    unordered_map<char, int> last;   // char -> last index seen
    int best = 0, left = 0;
    for (int right = 0; right < (int)s.size(); right++) {
        auto it = last.find(s[right]);
        if (it != last.end() && it->second >= left) left = it->second + 1;
        last[s[right]] = right;
        best = max(best, right - left + 1);
    }
    return best;
}`,
      java: `// Variable window: jump left past the previous copy of the character. O(n)
int lengthOfLongestSubstring(String s) {
    Map<Character, Integer> last = new HashMap<>();   // char -> last index seen
    int best = 0, left = 0;
    for (int right = 0; right < s.length(); right++) {
        char c = s.charAt(right);
        if (last.containsKey(c) && last.get(c) >= left) left = last.get(c) + 1;
        last.put(c, right);
        best = Math.max(best, right - left + 1);
    }
    return best;
}`,
      python: `# Variable window: jump left past the previous copy of the character. O(n)
def length_of_longest_substring(s: str) -> int:
    last, best, left = {}, 0, 0
    for right, c in enumerate(s):
        if c in last and last[c] >= left:
            left = last[c] + 1
        last[c] = right
        best = max(best, right - left + 1)
    return best`,
    },
    "linked-lists": {
      title: "Reverse a linked list",
      cpp: `struct ListNode {
    int val;
    ListNode* next;
    ListNode(int v) : val(v), next(nullptr) {}
};

// Re-point each node backwards, O(n) time, O(1) space
ListNode* reverseList(ListNode* head) {
    ListNode* prev = nullptr;
    while (head) {
        ListNode* next = head->next;
        head->next = prev;
        prev = head;
        head = next;
    }
    return prev;
}`,
      java: `class ListNode { int val; ListNode next; ListNode(int v) { val = v; } }

// Re-point each node backwards, O(n) time, O(1) space
ListNode reverseList(ListNode head) {
    ListNode prev = null;
    while (head != null) {
        ListNode next = head.next;
        head.next = prev;
        prev = head;
        head = next;
    }
    return prev;
}`,
      python: `class ListNode:
    def __init__(self, val, next=None):
        self.val, self.next = val, next

# Re-point each node backwards, O(n) time, O(1) space
def reverse_list(head):
    prev = None
    while head:
        nxt = head.next
        head.next = prev
        prev, head = head, nxt
    return prev`,
    },
    "stacks-queues": {
      title: "Valid parentheses with a stack",
      cpp: `#include <stack>
#include <string>
using namespace std;

// Push openers; every closer must match the most recent opener. O(n)
bool isValid(const string& s) {
    stack<char> st;
    for (char c : s) {
        if (c == '(' || c == '[' || c == '{') { st.push(c); continue; }
        if (st.empty()) return false;
        char open = st.top(); st.pop();
        if ((c == ')' && open != '(') || (c == ']' && open != '[') || (c == '}' && open != '{')) return false;
    }
    return st.empty();
}`,
      java: `// Push openers; every closer must match the most recent opener. O(n)
boolean isValid(String s) {
    Deque<Character> st = new ArrayDeque<>();
    for (char c : s.toCharArray()) {
        if (c == '(' || c == '[' || c == '{') { st.push(c); continue; }
        if (st.isEmpty()) return false;
        char open = st.pop();
        if ((c == ')' && open != '(') || (c == ']' && open != '[') || (c == '}' && open != '{')) return false;
    }
    return st.isEmpty();
}`,
      python: `# Push openers; every closer must match the most recent opener. O(n)
def is_valid(s: str) -> bool:
    pairs, stack = {")": "(", "]": "[", "}": "{"}, []
    for c in s:
        if c in "([{":
            stack.append(c)
        elif not stack or stack.pop() != pairs[c]:
            return False
    return not stack`,
    },
    "recursion-backtracking": {
      title: "All subsets with backtracking",
      cpp: `#include <vector>
using namespace std;

// Choose, explore, un-choose. O(n · 2^n)
void build(const vector<int>& nums, int i, vector<int>& cur, vector<vector<int>>& out) {
    if (i == (int)nums.size()) { out.push_back(cur); return; }
    build(nums, i + 1, cur, out);   // skip nums[i]
    cur.push_back(nums[i]);         // choose nums[i]
    build(nums, i + 1, cur, out);
    cur.pop_back();                 // un-choose
}

vector<vector<int>> subsets(const vector<int>& nums) {
    vector<vector<int>> out;
    vector<int> cur;
    build(nums, 0, cur, out);
    return out;
}`,
      java: `// Choose, explore, un-choose. O(n · 2^n)
List<List<Integer>> subsets(int[] nums) {
    List<List<Integer>> out = new ArrayList<>();
    build(nums, 0, new ArrayList<>(), out);
    return out;
}

void build(int[] nums, int i, List<Integer> cur, List<List<Integer>> out) {
    if (i == nums.length) { out.add(new ArrayList<>(cur)); return; }
    build(nums, i + 1, cur, out);   // skip nums[i]
    cur.add(nums[i]);               // choose nums[i]
    build(nums, i + 1, cur, out);
    cur.remove(cur.size() - 1);     // un-choose
}`,
      python: `# Choose, explore, un-choose. O(n · 2^n)
def subsets(nums: list[int]) -> list[list[int]]:
    out, cur = [], []

    def build(i: int) -> None:
        if i == len(nums):
            out.append(cur[:])
            return
        build(i + 1)          # skip nums[i]
        cur.append(nums[i])   # choose nums[i]
        build(i + 1)
        cur.pop()             # un-choose

    build(0)
    return out`,
    },
    "sorting-searching": {
      title: "Merge sort",
      cpp: `#include <vector>
using namespace std;

// Split, sort both halves, merge. O(n log n), stable. Sorts a[lo..hi).
void mergeSort(vector<int>& a, int lo, int hi) {
    if (hi - lo < 2) return;
    int mid = (lo + hi) / 2;
    mergeSort(a, lo, mid);
    mergeSort(a, mid, hi);
    vector<int> tmp;
    int i = lo, j = mid;
    while (i < mid && j < hi) tmp.push_back(a[i] <= a[j] ? a[i++] : a[j++]);
    while (i < mid) tmp.push_back(a[i++]);
    while (j < hi) tmp.push_back(a[j++]);
    for (int k = 0; k < (int)tmp.size(); k++) a[lo + k] = tmp[k];
}`,
      java: `// Split, sort both halves, merge. O(n log n), stable. Sorts a[lo..hi).
void mergeSort(int[] a, int lo, int hi) {
    if (hi - lo < 2) return;
    int mid = (lo + hi) / 2;
    mergeSort(a, lo, mid);
    mergeSort(a, mid, hi);
    int[] tmp = new int[hi - lo];
    int i = lo, j = mid, k = 0;
    while (i < mid && j < hi) tmp[k++] = a[i] <= a[j] ? a[i++] : a[j++];
    while (i < mid) tmp[k++] = a[i++];
    while (j < hi) tmp[k++] = a[j++];
    System.arraycopy(tmp, 0, a, lo, tmp.length);
}`,
      python: `# Split, sort both halves, merge. O(n log n), stable
def merge_sort(a: list[int]) -> list[int]:
    if len(a) < 2:
        return a
    mid = len(a) // 2
    left, right = merge_sort(a[:mid]), merge_sort(a[mid:])
    out, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i]); i += 1
        else:
            out.append(right[j]); j += 1
    return out + left[i:] + right[j:]`,
    },
    "binary-search-patterns": {
      title: "Lower bound: the one binary search template",
      cpp: `#include <vector>
using namespace std;

// First index with a[i] >= target (a.size() if none). O(log n)
int lowerBound(const vector<int>& a, int target) {
    int lo = 0, hi = (int)a.size();   // search in [lo, hi)
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] < target) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}`,
      java: `// First index with a[i] >= target (a.length if none). O(log n)
int lowerBound(int[] a, int target) {
    int lo = 0, hi = a.length;   // search in [lo, hi)
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] < target) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}`,
      python: `# First index with a[i] >= target (len(a) if none). O(log n)
def lower_bound(a: list[int], target: int) -> int:
    lo, hi = 0, len(a)   # search in [lo, hi)
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    return lo`,
    },
    "bit-manipulation": {
      title: "XOR and Brian Kernighan's bit count",
      cpp: `#include <vector>
using namespace std;

// x ^ x = 0 and x ^ 0 = x, so XOR-ing everything leaves the unpaired number
int singleNumber(const vector<int>& nums) {
    int x = 0;
    for (int n : nums) x ^= n;
    return x;
}

// n & (n - 1) clears the lowest set bit
int countBits(unsigned int n) {
    int c = 0;
    while (n) { n &= n - 1; c++; }
    return c;
}`,
      java: `// x ^ x = 0 and x ^ 0 = x, so XOR-ing everything leaves the unpaired number
int singleNumber(int[] nums) {
    int x = 0;
    for (int n : nums) x ^= n;
    return x;
}

// n & (n - 1) clears the lowest set bit
int countBits(int n) {
    int c = 0;
    while (n != 0) { n &= n - 1; c++; }
    return c;
}`,
      python: `from functools import reduce
from operator import xor

# x ^ x = 0 and x ^ 0 = x, so XOR-ing everything leaves the unpaired number
def single_number(nums: list[int]) -> int:
    return reduce(xor, nums, 0)

# n & (n - 1) clears the lowest set bit (for n >= 0)
def count_bits(n: int) -> int:
    c = 0
    while n:
        n &= n - 1
        c += 1
    return c`,
    },
    trees: {
      title: "Height of a binary tree",
      cpp: `#include <algorithm>
using namespace std;

struct TreeNode {
    int val;
    TreeNode *left, *right;
    TreeNode(int v) : val(v), left(nullptr), right(nullptr) {}
};

// Solve left, solve right, combine. O(n)
int maxDepth(TreeNode* root) {
    if (!root) return 0;
    return 1 + max(maxDepth(root->left), maxDepth(root->right));
}`,
      java: `class TreeNode { int val; TreeNode left, right; TreeNode(int v) { val = v; } }

// Solve left, solve right, combine. O(n)
int maxDepth(TreeNode root) {
    if (root == null) return 0;
    return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
}`,
      python: `class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

# Solve left, solve right, combine. O(n)
def max_depth(root) -> int:
    if not root:
        return 0
    return 1 + max(max_depth(root.left), max_depth(root.right))`,
    },
    bst: {
      title: "Validate a binary search tree",
      cpp: `#include <climits>

// TreeNode as in the Trees topic.
// Every node must lie strictly inside the (low, high) range set by its ancestors.
bool valid(TreeNode* node, long long low, long long high) {
    if (!node) return true;
    if (node->val <= low || node->val >= high) return false;
    return valid(node->left, low, node->val) && valid(node->right, node->val, high);
}

bool isValidBST(TreeNode* root) { return valid(root, LLONG_MIN, LLONG_MAX); }`,
      java: `// TreeNode as in the Trees topic.
// Every node must lie strictly inside the (low, high) range set by its ancestors.
boolean isValidBST(TreeNode root) { return valid(root, Long.MIN_VALUE, Long.MAX_VALUE); }

boolean valid(TreeNode node, long low, long high) {
    if (node == null) return true;
    if (node.val <= low || node.val >= high) return false;
    return valid(node.left, low, node.val) && valid(node.right, node.val, high);
}`,
      python: `# TreeNode as in the Trees topic.
# Every node must lie strictly inside the (low, high) range set by its ancestors.
def is_valid_bst(root, low=float("-inf"), high=float("inf")) -> bool:
    if not root:
        return True
    if not (low < root.val < high):
        return False
    return is_valid_bst(root.left, low, root.val) and is_valid_bst(root.right, root.val, high)`,
    },
    heaps: {
      title: "K-th largest element with a min-heap",
      cpp: `#include <vector>
#include <queue>
using namespace std;

// Keep only the k largest numbers in a min-heap. O(n log k)
int findKthLargest(const vector<int>& nums, int k) {
    priority_queue<int, vector<int>, greater<int>> heap;
    for (int x : nums) {
        heap.push(x);
        if ((int)heap.size() > k) heap.pop();
    }
    return heap.top();
}`,
      java: `// Keep only the k largest numbers in a min-heap. O(n log k)
int findKthLargest(int[] nums, int k) {
    PriorityQueue<Integer> heap = new PriorityQueue<>();   // min-heap
    for (int x : nums) {
        heap.offer(x);
        if (heap.size() > k) heap.poll();
    }
    return heap.peek();
}`,
      python: `import heapq

# Keep only the k largest numbers in a min-heap. O(n log k)
def find_kth_largest(nums: list[int], k: int) -> int:
    heap = []
    for x in nums:
        heapq.heappush(heap, x)
        if len(heap) > k:
            heapq.heappop(heap)
    return heap[0]`,
    },
    tries: {
      title: "A trie with insert, search and startsWith",
      cpp: `#include <string>
using namespace std;

// Lowercase words; every operation is O(word length)
struct Trie {
    Trie* next[26] = {};
    bool end = false;

    void insert(const string& word) {
        Trie* node = this;
        for (char c : word) {
            int i = c - 'a';
            if (!node->next[i]) node->next[i] = new Trie();
            node = node->next[i];
        }
        node->end = true;
    }

    Trie* walk(const string& s) {
        Trie* node = this;
        for (char c : s) {
            node = node->next[c - 'a'];
            if (!node) return nullptr;
        }
        return node;
    }

    bool search(const string& word) { Trie* n = walk(word); return n && n->end; }
    bool startsWith(const string& prefix) { return walk(prefix) != nullptr; }
};`,
      java: `// Lowercase words; every operation is O(word length)
class Trie {
    private final Trie[] next = new Trie[26];
    private boolean end;

    void insert(String word) {
        Trie node = this;
        for (char c : word.toCharArray()) {
            int i = c - 'a';
            if (node.next[i] == null) node.next[i] = new Trie();
            node = node.next[i];
        }
        node.end = true;
    }

    boolean search(String word) { Trie n = walk(word); return n != null && n.end; }
    boolean startsWith(String prefix) { return walk(prefix) != null; }

    private Trie walk(String s) {
        Trie node = this;
        for (char c : s.toCharArray()) {
            node = node.next[c - 'a'];
            if (node == null) return null;
        }
        return node;
    }
}`,
      python: `# Every operation is O(word length)
class Trie:
    def __init__(self):
        self.children, self.end = {}, False

    def insert(self, word: str) -> None:
        node = self
        for c in word:
            node = node.children.setdefault(c, Trie())
        node.end = True

    def _walk(self, s: str):
        node = self
        for c in s:
            node = node.children.get(c)
            if node is None:
                return None
        return node

    def search(self, word: str) -> bool:
        node = self._walk(word)
        return node is not None and node.end

    def starts_with(self, prefix: str) -> bool:
        return self._walk(prefix) is not None`,
    },
    graphs: {
      title: "Number of islands with DFS flood fill",
      cpp: `#include <vector>
using namespace std;

// Sink every cell of an island once you find it. O(rows · cols)
void sink(vector<vector<char>>& g, int r, int c) {
    if (r < 0 || c < 0 || r >= (int)g.size() || c >= (int)g[0].size() || g[r][c] != '1') return;
    g[r][c] = '0';
    sink(g, r + 1, c); sink(g, r - 1, c); sink(g, r, c + 1); sink(g, r, c - 1);
}

int numIslands(vector<vector<char>>& grid) {
    int count = 0;
    for (int r = 0; r < (int)grid.size(); r++)
        for (int c = 0; c < (int)grid[0].size(); c++)
            if (grid[r][c] == '1') { count++; sink(grid, r, c); }
    return count;
}`,
      java: `// Sink every cell of an island once you find it. O(rows · cols)
int numIslands(char[][] grid) {
    int count = 0;
    for (int r = 0; r < grid.length; r++)
        for (int c = 0; c < grid[0].length; c++)
            if (grid[r][c] == '1') { count++; sink(grid, r, c); }
    return count;
}

void sink(char[][] g, int r, int c) {
    if (r < 0 || c < 0 || r >= g.length || c >= g[0].length || g[r][c] != '1') return;
    g[r][c] = '0';
    sink(g, r + 1, c); sink(g, r - 1, c); sink(g, r, c + 1); sink(g, r, c - 1);
}`,
      python: `# Sink every cell of an island once you find it. O(rows · cols)
def num_islands(grid: list[list[str]]) -> int:
    rows, cols = len(grid), len(grid[0])

    def sink(r: int, c: int) -> None:
        if 0 <= r < rows and 0 <= c < cols and grid[r][c] == "1":
            grid[r][c] = "0"
            sink(r + 1, c); sink(r - 1, c); sink(r, c + 1); sink(r, c - 1)

    count = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == "1":
                count += 1
                sink(r, c)
    return count`,
    },
    greedy: {
      title: "Jump Game: track the farthest reach",
      cpp: `#include <vector>
#include <algorithm>
using namespace std;

// Greedy: keep the farthest index reachable so far. O(n)
bool canJump(const vector<int>& nums) {
    int reach = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        if (i > reach) return false;   // stuck before index i
        reach = max(reach, i + nums[i]);
    }
    return true;
}`,
      java: `// Greedy: keep the farthest index reachable so far. O(n)
boolean canJump(int[] nums) {
    int reach = 0;
    for (int i = 0; i < nums.length; i++) {
        if (i > reach) return false;   // stuck before index i
        reach = Math.max(reach, i + nums[i]);
    }
    return true;
}`,
      python: `# Greedy: keep the farthest index reachable so far. O(n)
def can_jump(nums: list[int]) -> bool:
    reach = 0
    for i, step in enumerate(nums):
        if i > reach:   # stuck before index i
            return False
        reach = max(reach, i + step)
    return True`,
    },
    "dynamic-programming": {
      title: "Coin change (bottom-up DP)",
      cpp: `#include <vector>
#include <algorithm>
using namespace std;

// dp[a] = fewest coins that make amount a. O(amount · coins)
int coinChange(const vector<int>& coins, int amount) {
    vector<int> dp(amount + 1, amount + 1);   // amount + 1 means "impossible"
    dp[0] = 0;
    for (int a = 1; a <= amount; a++)
        for (int c : coins)
            if (c <= a) dp[a] = min(dp[a], dp[a - c] + 1);
    return dp[amount] > amount ? -1 : dp[amount];
}`,
      java: `// dp[a] = fewest coins that make amount a. O(amount · coins)
int coinChange(int[] coins, int amount) {
    int[] dp = new int[amount + 1];
    Arrays.fill(dp, amount + 1);   // amount + 1 means "impossible"
    dp[0] = 0;
    for (int a = 1; a <= amount; a++)
        for (int c : coins)
            if (c <= a) dp[a] = Math.min(dp[a], dp[a - c] + 1);
    return dp[amount] > amount ? -1 : dp[amount];
}`,
      python: `# dp[a] = fewest coins that make amount a. O(amount · coins)
def coin_change(coins: list[int], amount: int) -> int:
    dp = [0] + [amount + 1] * amount   # amount + 1 means "impossible"
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a:
                dp[a] = min(dp[a], dp[a - c] + 1)
    return -1 if dp[amount] > amount else dp[amount]`,
    },
  };

  // Practice problems (LeetCode)
  const E = "Easy", M = "Medium", H = "Hard";
  const PROBLEMS = {
    arrays: [lc("Two Sum", "two-sum", E), lc("Best Time to Buy and Sell Stock", "best-time-to-buy-and-sell-stock", E), lc("Contains Duplicate", "contains-duplicate", E), lc("Move Zeroes", "move-zeroes", E), lc("Maximum Subarray", "maximum-subarray", M), lc("Product of Array Except Self", "product-of-array-except-self", M), lc("Rotate Array", "rotate-array", M), lc("Merge Intervals", "merge-intervals", M)],
    strings: [lc("Valid Anagram", "valid-anagram", E), lc("Valid Palindrome", "valid-palindrome", E), lc("Longest Common Prefix", "longest-common-prefix", E), lc("Reverse Words in a String", "reverse-words-in-a-string", M), lc("Group Anagrams", "group-anagrams", M), lc("Longest Palindromic Substring", "longest-palindromic-substring", M), lc("String to Integer (atoi)", "string-to-integer-atoi", M)],
    hashing: [lc("Two Sum", "two-sum", E), lc("Contains Duplicate", "contains-duplicate", E), lc("Happy Number", "happy-number", E), lc("Group Anagrams", "group-anagrams", M), lc("Top K Frequent Elements", "top-k-frequent-elements", M), lc("Longest Consecutive Sequence", "longest-consecutive-sequence", M), lc("Subarray Sum Equals K", "subarray-sum-equals-k", M)],
    "two-pointers": [lc("Valid Palindrome", "valid-palindrome", E), lc("Remove Duplicates from Sorted Array", "remove-duplicates-from-sorted-array", E), lc("Two Sum II - Input Array Is Sorted", "two-sum-ii-input-array-is-sorted", M), lc("3Sum", "3sum", M), lc("Container With Most Water", "container-with-most-water", M), lc("Sort Colors", "sort-colors", M), lc("Trapping Rain Water", "trapping-rain-water", H)],
    "sliding-window": [lc("Maximum Average Subarray I", "maximum-average-subarray-i", E), lc("Longest Substring Without Repeating Characters", "longest-substring-without-repeating-characters", M), lc("Longest Repeating Character Replacement", "longest-repeating-character-replacement", M), lc("Permutation in String", "permutation-in-string", M), lc("Minimum Size Subarray Sum", "minimum-size-subarray-sum", M), lc("Fruit Into Baskets", "fruit-into-baskets", M), lc("Minimum Window Substring", "minimum-window-substring", H), lc("Sliding Window Maximum", "sliding-window-maximum", H)],
    "linked-lists": [lc("Reverse Linked List", "reverse-linked-list", E), lc("Merge Two Sorted Lists", "merge-two-sorted-lists", E), lc("Linked List Cycle", "linked-list-cycle", E), lc("Middle of the Linked List", "middle-of-the-linked-list", E), lc("Palindrome Linked List", "palindrome-linked-list", E), lc("Remove Nth Node From End of List", "remove-nth-node-from-end-of-list", M), lc("Reorder List", "reorder-list", M), lc("LRU Cache", "lru-cache", M)],
    "stacks-queues": [lc("Valid Parentheses", "valid-parentheses", E), lc("Implement Queue using Stacks", "implement-queue-using-stacks", E), lc("Next Greater Element I", "next-greater-element-i", E), lc("Min Stack", "min-stack", M), lc("Evaluate Reverse Polish Notation", "evaluate-reverse-polish-notation", M), lc("Daily Temperatures", "daily-temperatures", M), lc("Largest Rectangle in Histogram", "largest-rectangle-in-histogram", H)],
    "recursion-backtracking": [lc("Subsets", "subsets", M), lc("Permutations", "permutations", M), lc("Combination Sum", "combination-sum", M), lc("Generate Parentheses", "generate-parentheses", M), lc("Letter Combinations of a Phone Number", "letter-combinations-of-a-phone-number", M), lc("Word Search", "word-search", M), lc("Palindrome Partitioning", "palindrome-partitioning", M), lc("N-Queens", "n-queens", H)],
    "sorting-searching": [lc("Merge Sorted Array", "merge-sorted-array", E), lc("Binary Search", "binary-search", E), lc("Sort Colors", "sort-colors", M), lc("Sort an Array", "sort-an-array", M), lc("Kth Largest Element in an Array", "kth-largest-element-in-an-array", M), lc("Merge Intervals", "merge-intervals", M), lc("Largest Number", "largest-number", M)],
    "binary-search-patterns": [lc("Binary Search", "binary-search", E), lc("Search Insert Position", "search-insert-position", E), lc("Find First and Last Position of Element in Sorted Array", "find-first-and-last-position-of-element-in-sorted-array", M), lc("Search in Rotated Sorted Array", "search-in-rotated-sorted-array", M), lc("Find Minimum in Rotated Sorted Array", "find-minimum-in-rotated-sorted-array", M), lc("Search a 2D Matrix", "search-a-2d-matrix", M), lc("Koko Eating Bananas", "koko-eating-bananas", M), lc("Capacity To Ship Packages Within D Days", "capacity-to-ship-packages-within-d-days", M), lc("Median of Two Sorted Arrays", "median-of-two-sorted-arrays", H)],
    "bit-manipulation": [lc("Single Number", "single-number", E), lc("Number of 1 Bits", "number-of-1-bits", E), lc("Counting Bits", "counting-bits", E), lc("Missing Number", "missing-number", E), lc("Power of Two", "power-of-two", E), lc("Reverse Bits", "reverse-bits", E), lc("Sum of Two Integers", "sum-of-two-integers", M)],
    trees: [lc("Maximum Depth of Binary Tree", "maximum-depth-of-binary-tree", E), lc("Invert Binary Tree", "invert-binary-tree", E), lc("Symmetric Tree", "symmetric-tree", E), lc("Diameter of Binary Tree", "diameter-of-binary-tree", E), lc("Balanced Binary Tree", "balanced-binary-tree", E), lc("Binary Tree Level Order Traversal", "binary-tree-level-order-traversal", M), lc("Binary Tree Right Side View", "binary-tree-right-side-view", M), lc("Lowest Common Ancestor of a Binary Tree", "lowest-common-ancestor-of-a-binary-tree", M)],
    bst: [lc("Search in a Binary Search Tree", "search-in-a-binary-search-tree", E), lc("Convert Sorted Array to Binary Search Tree", "convert-sorted-array-to-binary-search-tree", E), lc("Insert into a Binary Search Tree", "insert-into-a-binary-search-tree", M), lc("Validate Binary Search Tree", "validate-binary-search-tree", M), lc("Kth Smallest Element in a BST", "kth-smallest-element-in-a-bst", M), lc("Delete Node in a BST", "delete-node-in-a-bst", M), lc("Lowest Common Ancestor of a Binary Search Tree", "lowest-common-ancestor-of-a-binary-search-tree", M)],
    heaps: [lc("Last Stone Weight", "last-stone-weight", E), lc("Kth Largest Element in a Stream", "kth-largest-element-in-a-stream", E), lc("Kth Largest Element in an Array", "kth-largest-element-in-an-array", M), lc("Top K Frequent Elements", "top-k-frequent-elements", M), lc("K Closest Points to Origin", "k-closest-points-to-origin", M), lc("Task Scheduler", "task-scheduler", M), lc("Merge k Sorted Lists", "merge-k-sorted-lists", H), lc("Find Median from Data Stream", "find-median-from-data-stream", H)],
    tries: [lc("Implement Trie (Prefix Tree)", "implement-trie-prefix-tree", M), lc("Design Add and Search Words Data Structure", "design-add-and-search-words-data-structure", M), lc("Replace Words", "replace-words", M), lc("Search Suggestions System", "search-suggestions-system", M), lc("Maximum XOR of Two Numbers in an Array", "maximum-xor-of-two-numbers-in-an-array", M), lc("Word Search II", "word-search-ii", H)],
    graphs: [lc("Number of Islands", "number-of-islands", M), lc("Clone Graph", "clone-graph", M), lc("Rotting Oranges", "rotting-oranges", M), lc("Course Schedule", "course-schedule", M), lc("Pacific Atlantic Water Flow", "pacific-atlantic-water-flow", M), lc("Redundant Connection", "redundant-connection", M), lc("Network Delay Time", "network-delay-time", M), lc("Word Ladder", "word-ladder", H)],
    greedy: [lc("Assign Cookies", "assign-cookies", E), lc("Lemonade Change", "lemonade-change", E), lc("Jump Game", "jump-game", M), lc("Jump Game II", "jump-game-ii", M), lc("Gas Station", "gas-station", M), lc("Partition Labels", "partition-labels", M), lc("Non-overlapping Intervals", "non-overlapping-intervals", M), lc("Minimum Number of Arrows to Burst Balloons", "minimum-number-of-arrows-to-burst-balloons", M)],
    "dynamic-programming": [lc("Climbing Stairs", "climbing-stairs", E), lc("House Robber", "house-robber", M), lc("Coin Change", "coin-change", M), lc("Longest Increasing Subsequence", "longest-increasing-subsequence", M), lc("Unique Paths", "unique-paths", M), lc("Longest Common Subsequence", "longest-common-subsequence", M), lc("Partition Equal Subset Sum", "partition-equal-subset-sum", M), lc("Edit Distance", "edit-distance", M)],
  };

  const ORDER = [
    "arrays", "strings", "hashing", "two-pointers", "sliding-window", "linked-lists", "stacks-queues",
    "recursion-backtracking", "sorting-searching", "binary-search-patterns", "bit-manipulation",
    "trees", "bst", "heaps", "tries", "graphs", "greedy", "dynamic-programming",
  ];
  // Every DSA topic gets the same core practice resources
  const LINKS = Object.fromEntries(ORDER.map((id) => [id, [R.striver, R.neetcode, R.roadmapDSA, R.gfg]]));

  finish(category, {
    order: ORDER,
    links: LINKS,
    code: CODE,
    problems: PROBLEMS,
    channels: {
      arrays: [ch("kunal", "Arrays explained from first principles in his DSA bootcamp.")],
      "linked-lists": [ch("jenny", "Detailed linked list lectures with diagrams.")],
      "stacks-queues": [ch("jenny", "Stacks and queues explained step by step.")],
      "recursion-backtracking": [ch("kunal", "One of the clearest recursion series on YouTube.")],
      "sorting-searching": [ch("jenny", "Every sorting algorithm traced by hand.")],
      trees: [ch("jenny", "Tree concepts and traversals in depth.")],
      graphs: [ch("jenny", "Graph algorithms explained with examples.")],
      "dynamic-programming": [ch("jenny", "DP problems worked through slowly.")],
    },
  });
})();
