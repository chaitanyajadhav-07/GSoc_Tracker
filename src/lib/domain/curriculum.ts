import { TaskPriority } from "../types/database";
import { enumerateDates, getDayOfWeekName, isWeekendDate } from "./timezone";

export interface PhaseDefinition {
  phase_number: number;
  name: string;
  description: string;
  start_date: string;
  end_date: string;
}

export interface CurriculumTaskTemplate {
  seed_key: string;
  phase_number: number;
  scheduled_date: string;
  original_scheduled_date: string;
  day_of_week: string;
  topic: string;
  category: string;
  title: string;
  description: string;
  estimated_minutes: number;
  priority: TaskPriority;
}

export const GSOC_START_DATE = "2027-01-01";
export const GSOC_DEADLINE_DATE = "2027-03-30";

export const PREPARATION_PHASES: PhaseDefinition[] = [
  {
    phase_number: 1,
    name: "Phase 1: Technical Foundation",
    description:
      "Master Modern C++, STL, RAII, smart pointers, move semantics, DSA, Git/GitHub, Linux, CMake, GDB, GoogleTest, and build a small C++ project.",
    start_date: "2027-01-01",
    end_date: "2027-01-31",
  },
  {
    phase_number: 2,
    name: "Phase 2: Organization Exploration",
    description:
      "Explore target C++ open-source organizations (KDE, Blender, FreeCAD, LLVM, CGAL, GNU Radio — exploration targets, not confirmed GSoC 2027 orgs), compare tech stacks, and shortlist top candidates.",
    start_date: "2027-02-01",
    end_date: "2027-02-17",
  },
  {
    phase_number: 3,
    name: "Phase 3: Organization Selection",
    description:
      "Review officially announced GSoC 2027 organizations, analyze accepted org project ideas, study target repositories, and identify beginner-friendly issues.",
    start_date: "2027-02-18",
    end_date: "2027-02-28",
  },
  {
    phase_number: 4,
    name: "Phase 4: Open-Source Contributions",
    description:
      "Build selected repositories locally, understand code architecture, fix good-first-issues, submit pull requests, engage with community channels, and connect with mentors.",
    start_date: "2027-03-01",
    end_date: "2027-03-14",
  },
  {
    phase_number: 5,
    name: "Phase 5: Application Preparation",
    description:
      "Lock in your project idea, clarify requirements, draft a rigorous technical proposal with deliverables and timeline, iterate on mentor feedback, and submit before March 30.",
    start_date: "2027-03-15",
    end_date: "2027-03-30",
  },
];

interface DailyTaskSeed {
  topic: string;
  category: string;
  title: string;
  description: string;
  estimated_minutes: number;
  priority: TaskPriority;
}

// Explicit day-by-day blueprints for all 89 days (Jan 1 - Mar 30, 2027)
const DAILY_BLUEPRINTS: Record<string, DailyTaskSeed[]> = {
  // ================= PHASE 1: JANUARY 1 - 31 =================
  "2027-01-01": [
    {
      topic: "Modern C++",
      category: "Modern C++",
      title: "Setup C++20 Toolchain & Review Value Categories",
      description:
        "Configure GCC/Clang with -Wall -Wextra -Wpedantic -std=c++20. Review lvalues, prvalues, xvalues, and auto/decltype type deduction.",
      estimated_minutes: 60,
      priority: "high",
    },
    {
      topic: "Linux and terminal",
      category: "Linux & Terminal",
      title: "Shell Productivity & Dotfiles Baseline",
      description:
        "Organize workspace directory, practice ripgrep, find, tmux/terminal splits, and configure clean shell aliases for C++ builds.",
      estimated_minutes: 45,
      priority: "medium",
    },
  ],
  "2027-01-02": [
    {
      topic: "Git and GitHub",
      category: "Git & GitHub",
      title: "Lighter Review: Git Internals, Reflog & Interactive Rebase",
      description:
        "Practice git rebase -i, git cherry-pick, and git reflog recovery on a sandbox repo. Write clean conventional commits.",
      estimated_minutes: 50,
      priority: "medium",
    },
    {
      topic: "Modern C++",
      category: "Modern C++",
      title: "Weekend Practice: Structured Bindings & std::optional",
      description:
        "Refactor 3 small C++ utility functions to replace sentinel error codes with std::optional and structured bindings.",
      estimated_minutes: 40,
      priority: "low",
    },
  ],
  "2027-01-03": [
    {
      topic: "Data Structures and Algorithms",
      category: "DSA",
      title: "Lighter Review: Complexity Analysis & Two-Pointer Patterns",
      description:
        "Review Big-O/amortized complexity and solve 2 medium array/two-pointer problems in C++ focusing on clean STL usage.",
      estimated_minutes: 75,
      priority: "medium",
    },
  ],
  "2027-01-04": [
    {
      topic: "Modern C++",
      category: "Modern C++",
      title: "RAII & Deterministic Resource Ownership",
      description:
        "Study RAII principles, exception-safe resource wrappers, and Rule of Zero vs Rule of Five with concrete file-handle examples.",
      estimated_minutes: 55,
      priority: "critical",
    },
    {
      topic: "Data Structures and Algorithms",
      category: "DSA",
      title: "Sliding Window & Prefix Sum Drills",
      description:
        "Solve 2 sliding-window problems using std::vector and std::unordered_map; benchmark naive vs O(n) approaches.",
      estimated_minutes: 45,
      priority: "high",
    },
    {
      topic: "Git and GitHub",
      category: "Git & GitHub",
      title: "Branching Hygiene & Upstream Sync Workflow",
      description:
        "Practice upstream remote sync, fetch + rebase onto upstream/main, and clean squash merges.",
      estimated_minutes: 20,
      priority: "medium",
    },
  ],
  "2027-01-05": [
    {
      topic: "Modern C++",
      category: "Modern C++",
      title: "Smart Pointers: unique_ptr, shared_ptr & weak_ptr",
      description:
        "Implement ownership graphs using std::unique_ptr, std::make_unique, custom deleters, and break cyclic references with std::weak_ptr.",
      estimated_minutes: 60,
      priority: "critical",
    },
    {
      topic: "CMake and build systems",
      category: "CMake & Build",
      title: "Modern Target-Based CMake Basics",
      description:
        "Create an out-of-source CMakeLists.txt using add_executable, target_compile_features, and target_compile_options.",
      estimated_minutes: 60,
      priority: "high",
    },
  ],
  "2027-01-06": [
    {
      topic: "Modern C++",
      category: "Modern C++",
      title: "Move Semantics & Perfect Forwarding",
      description:
        "Implement a dynamic buffer class with move constructor/assignment (noexcept), std::move, std::forward, and verify copy elision.",
      estimated_minutes: 65,
      priority: "critical",
    },
    {
      topic: "Data Structures and Algorithms",
      category: "DSA",
      title: "STL Containers Deep Dive: vector, deque, list, map",
      description:
        "Compare cache locality, iterator invalidation rules, and emplace_back vs push_back across STL sequence/associative containers.",
      estimated_minutes: 55,
      priority: "high",
    },
  ],
  "2027-01-07": [
    {
      topic: "Debugging using GDB",
      category: "Debugging (GDB)",
      title: "GDB Fundamentals: Breakpoints, Backtraces & Watchpoints",
      description:
        "Compile with -g -O0, inspect stack frames with bt/frame/info locals, set conditional breakpoints, and trace memory corruption.",
      estimated_minutes: 60,
      priority: "high",
    },
    {
      topic: "Data Structures and Algorithms",
      category: "DSA",
      title: "Stacks, Queues & Monotonic Stack Problems",
      description:
        "Implement and solve 2 monotonic stack problems in C++ (Next Greater Element, Daily Temperatures) using std::stack.",
      estimated_minutes: 60,
      priority: "medium",
    },
  ],
  "2027-01-08": [
    {
      topic: "Unit testing using GoogleTest",
      category: "Testing (GoogleTest)",
      title: "Integrate GoogleTest with CMake FetchContent",
      description:
        "Wire GoogleTest via FetchContent and enable_testing()/ctest. Write parameterized TEST_P and fixture TEST_F suites.",
      estimated_minutes: 65,
      priority: "high",
    },
    {
      topic: "Modern C++",
      category: "Modern C++",
      title: "STL Algorithms & Lambda Expressions",
      description:
        "Replace raw loops with std::transform, std::accumulate, std::partition, std::erase_if, and generic lambdas.",
      estimated_minutes: 55,
      priority: "medium",
    },
  ],
  "2027-01-09": [
    {
      topic: "Modern C++",
      category: "Project Work",
      title: "Mini-Project Kickoff: C++20 Log & Metric Analyzer",
      description:
        "Scaffold a clean multi-target CMake C++20 project with core library, CLI binary, and GoogleTest suite on GitHub.",
      estimated_minutes: 90,
      priority: "high",
    },
  ],
  "2027-01-10": [
    {
      topic: "Modern C++",
      category: "Review",
      title: "Lighter Review: Week 1 C++ Ownership & Build Checklist",
      description:
        "Review RAII, smart pointers, move semantics notes; clean up mini-project CMake warnings and run ASan/UBSan checks.",
      estimated_minutes: 75,
      priority: "low",
    },
  ],
  "2027-01-11": [
    {
      topic: "Modern C++",
      category: "Modern C++",
      title: "Templates, SFINAE Basics & C++20 Concepts",
      description:
        "Write constrained function templates using requires clauses and std::integral/std::floating_point concepts.",
      estimated_minutes: 60,
      priority: "high",
    },
    {
      topic: "Data Structures and Algorithms",
      category: "DSA",
      title: "Binary Search & Search-on-Answer Patterns",
      description:
        "Practice std::lower_bound/upper_bound and solve 2 binary-search-on-answer problems cleanly.",
      estimated_minutes: 60,
      priority: "high",
    },
  ],
  "2027-01-12": [
    {
      topic: "CMake and build systems",
      category: "CMake & Build",
      title: "Static vs Shared Libraries, Ninja & Sanitizers",
      description:
        "Configure Ninja generator, build static/shared library targets, and add a CMake preset for -fsanitize=address,undefined.",
      estimated_minutes: 60,
      priority: "high",
    },
    {
      topic: "Linux and terminal",
      category: "Linux & Terminal",
      title: "Process Inspection, ldd, nm & Compilation Pipeline",
      description:
        "Trace preprocessing, compilation, assembly, and linking; inspect symbols with nm/objdump and shared libs with ldd.",
      estimated_minutes: 60,
      priority: "medium",
    },
  ],
  "2027-01-13": [
    {
      topic: "Data Structures and Algorithms",
      category: "DSA",
      title: "Binary Trees & Recursive/Iterative Traversals",
      description:
        "Solve 3 tree problems (level-order, LCA, diameter) using smart pointers or index-based arenas.",
      estimated_minutes: 70,
      priority: "high",
    },
    {
      topic: "Modern C++",
      category: "Modern C++",
      title: "std::variant, std::visit & Error Handling Patterns",
      description:
        "Model AST/log parse results with std::variant + overloaded visitor pattern instead of virtual dispatch.",
      estimated_minutes: 50,
      priority: "medium",
    },
  ],
  "2027-01-14": [
    {
      topic: "Debugging using GDB",
      category: "Debugging (GDB)",
      title: "GDB TUI, Core Dumps & STL Pretty Printers",
      description:
        "Debug segfaults and iterator invalidation using GDB TUI mode, reverse/core-dump inspection, and p/x commands.",
      estimated_minutes: 60,
      priority: "high",
    },
    {
      topic: "Git and GitHub",
      category: "Git & GitHub",
      title: "Git Bisect & Blame Bug Hunting Lab",
      description:
        "Practice git bisect run with a CTest binary to automatically pinpoint a regression commit.",
      estimated_minutes: 60,
      priority: "medium",
    },
  ],
  "2027-01-15": [
    {
      topic: "Unit testing using GoogleTest",
      category: "Testing (GoogleTest)",
      title: "GoogleMock Basics & Dependency Injection in C++",
      description:
        "Design an abstract IReader interface, create a MockReader with MOCK_METHOD, and verify parser call expectations.",
      estimated_minutes: 65,
      priority: "high",
    },
    {
      topic: "Data Structures and Algorithms",
      category: "DSA",
      title: "Heaps & Priority Queues (Top-K / Scheduling)",
      description:
        "Use std::priority_queue with custom comparators to solve 2 scheduling/top-K problems.",
      estimated_minutes: 55,
      priority: "medium",
    },
  ],
  "2027-01-16": [
    {
      topic: "Modern C++",
      category: "Project Work",
      title: "Project Milestone: Streaming Parser & Unit Tests",
      description:
        "Implement std::string_view zero-copy log line parser in the mini-project and achieve >90% test coverage with GoogleTest.",
      estimated_minutes: 90,
      priority: "high",
    },
  ],
  "2027-01-17": [
    {
      topic: "Data Structures and Algorithms",
      category: "Review",
      title: "Lighter Review: Trees, Heaps & CMake Notes Consolidation",
      description:
        "Re-solve 1 tricky tree problem from scratch without hints and update C++/CMake cheat sheet.",
      estimated_minutes: 75,
      priority: "low",
    },
  ],
  "2027-01-18": [
    {
      topic: "Data Structures and Algorithms",
      category: "DSA",
      title: "Graph Representations, BFS & DFS",
      description:
        "Implement adjacency list graphs in C++; solve connected components, cycle detection, and topological sort (Kahn's algorithm).",
      estimated_minutes: 70,
      priority: "high",
    },
    {
      topic: "Modern C++",
      category: "Modern C++",
      title: "constexpr, consteval & Compile-Time Computation",
      description:
        "Build compile-time lookup tables and constexpr validation helpers; verify evaluation via static_assert.",
      estimated_minutes: 50,
      priority: "medium",
    },
  ],
  "2027-01-19": [
    {
      topic: "Data Structures and Algorithms",
      category: "DSA",
      title: "Shortest Paths: Dijkstra & Union-Find (DSU)",
      description:
        "Implement Disjoint Set Union with path compression/rank and Dijkstra's algorithm with std::priority_queue.",
      estimated_minutes: 75,
      priority: "high",
    },
    {
      topic: "Linux and terminal",
      category: "Linux & Terminal",
      title: "Bash Scripting & Build Automation Helpers",
      description:
        "Write a robust bash script (set -euo pipefail) to run configure, build, ASan tests, and clang-format checks.",
      estimated_minutes: 45,
      priority: "medium",
    },
  ],
  "2027-01-20": [
    {
      topic: "Modern C++",
      category: "Modern C++",
      title: "Concurrency Basics: std::thread, mutex & lock_guard",
      description:
        "Study data races, std::scoped_lock, std::unique_lock, condition_variable, and std::atomic memory visibility basics.",
      estimated_minutes: 70,
      priority: "high",
    },
    {
      topic: "Debugging using GDB",
      category: "Debugging (GDB)",
      title: "Debugging Multithreaded Programs & ThreadSanitizer",
      description:
        "Use GDB info threads / thread apply all bt and run a small race condition sample under -fsanitize=thread.",
      estimated_minutes: 50,
      priority: "medium",
    },
  ],
  "2027-01-21": [
    {
      topic: "CMake and build systems",
      category: "CMake & Build",
      title: "find_package, pkg-config & External Dependencies",
      description:
        "Practice consuming external libraries via find_package and pkg-config; understand CMakePresets.json workflows.",
      estimated_minutes: 60,
      priority: "high",
    },
    {
      topic: "Modern C++",
      category: "Modern C++",
      title: "C++20 std::ranges & std::span",
      description:
        "Refactor raw pointer+length APIs to std::span and compose lazy transformations with std::views::filter/transform.",
      estimated_minutes: 60,
      priority: "medium",
    },
  ],
  "2027-01-22": [
    {
      topic: "Data Structures and Algorithms",
      category: "DSA",
      title: "Dynamic Programming Foundations (1D & 2D)",
      description:
        "Solve 3 classic DP problems (knapsack/coin change/LIS) comparing memoization vs bottom-up tabulation.",
      estimated_minutes: 75,
      priority: "high",
    },
    {
      topic: "Git and GitHub",
      category: "Git & GitHub",
      title: "GitHub Actions CI for C++ (CMake + CTest)",
      description:
        "Add a .github/workflows/ci.yml pipeline to build the mini-project and execute ctest on every push/PR.",
      estimated_minutes: 45,
      priority: "medium",
    },
  ],
  "2027-01-23": [
    {
      topic: "Modern C++",
      category: "Project Work",
      title: "Project Milestone: Thread-Safe Aggregator & CLI Flags",
      description:
        "Add concurrent file-chunk aggregation and structured JSON/CSV summary output to the C++20 mini-project.",
      estimated_minutes: 90,
      priority: "high",
    },
  ],
  "2027-01-24": [
    {
      topic: "Data Structures and Algorithms",
      category: "Review",
      title: "Lighter Review: Graphs & DP Pattern Recap",
      description:
        "Review graph & DP templates; inspect mini-project CI logs and fix any static analyzer warnings.",
      estimated_minutes: 75,
      priority: "low",
    },
  ],
  "2027-01-25": [
    {
      topic: "Modern C++",
      category: "Modern C++",
      title: "Memory Layout, Alignment, Padding & Cache Performance",
      description:
        "Analyze struct padding with sizeof/alignof, AoS vs SoA layout tradeoffs, and reserve() optimization.",
      estimated_minutes: 60,
      priority: "medium",
    },
    {
      topic: "Data Structures and Algorithms",
      category: "DSA",
      title: "Tries & String Matching Essentials",
      description:
        "Implement a compact Trie in C++ using smart pointers or vector pool; solve 2 prefix/dictionary problems.",
      estimated_minutes: 60,
      priority: "medium",
    },
  ],
  "2027-01-26": [
    {
      topic: "Unit testing using GoogleTest",
      category: "Testing (GoogleTest)",
      title: "Edge-Case Testing, Fuzz Inputs & Death Tests",
      description:
        "Write malformed-input tests, boundary assertions, and CTest parallel test execution for the C++ project.",
      estimated_minutes: 60,
      priority: "high",
    },
    {
      topic: "Linux and terminal",
      category: "Linux & Terminal",
      title: "strace, perf Basics & Valgrind/ASan Comparison",
      description:
        "Profile a test binary with perf stat / time and inspect system calls with strace.",
      estimated_minutes: 60,
      priority: "medium",
    },
  ],
  "2027-01-27": [
    {
      topic: "Modern C++",
      category: "Modern C++",
      title: "Code Quality: clang-format, clang-tidy & Warnings as Errors",
      description:
        "Configure .clang-format and .clang-tidy rules (modernize-*, bugprone-*) across the entire mini-project.",
      estimated_minutes: 60,
      priority: "high",
    },
    {
      topic: "Data Structures and Algorithms",
      category: "DSA",
      title: "Mixed Timed DSA Practice (2 Mediums)",
      description:
        "Complete 2 timed 30-min C++ DSA problems focusing on clean invariants and zero compiler warnings.",
      estimated_minutes: 60,
      priority: "medium",
    },
  ],
  "2027-01-28": [
    {
      topic: "Modern C++",
      category: "Project Work",
      title: "Project Polish: Documentation, README & Benchmarks",
      description:
        "Write architecture notes, build instructions, and micro-benchmarks for the C++20 Log Analyzer project.",
      estimated_minutes: 75,
      priority: "high",
    },
    {
      topic: "Git and GitHub",
      category: "Git & GitHub",
      title: "Open-Source PR Etiquette & Patch Review Checklist",
      description:
        "Review how mature C++ OSS projects structure PR descriptions, commit messages, and test evidence.",
      estimated_minutes: 45,
      priority: "medium",
    },
  ],
  "2027-01-29": [
    {
      topic: "Debugging using GDB",
      category: "Debugging (GDB)",
      title: "GDB Scripting & Catching Exceptions",
      description:
        "Practice catch throw, .gdbinit helpers, and debugging C++ template/STL call stacks cleanly.",
      estimated_minutes: 60,
      priority: "medium",
    },
    {
      topic: "CMake and build systems",
      category: "CMake & Build",
      title: "Install Targets, CPack & Export Config Basics",
      description:
        "Add install(TARGETS ...) rules to understand how large C++ projects package headers and binaries.",
      estimated_minutes: 60,
      priority: "medium",
    },
  ],
  "2027-01-30": [
    {
      topic: "Modern C++",
      category: "Project Work",
      title: "Finalize Phase 1 C++ Project & Tag Release v1.0",
      description:
        "Verify all GoogleTest suites pass under ASan/UBSan in CI, tag v1.0, and archive clean project showcase.",
      estimated_minutes: 90,
      priority: "high",
    },
  ],
  "2027-01-31": [
    {
      topic: "Modern C++",
      category: "Review",
      title: "Phase 1 Retrospective & Phase 2 Prep",
      description:
        "Lighter review of January milestones; verify Linux/C++/Git environment is ready for cloning large OSS repositories.",
      estimated_minutes: 75,
      priority: "low",
    },
  ],

  // ================= PHASE 2: FEBRUARY 1 - 17 =================
  // Exploration targets (not confirmed GSoC 2027 orgs)
  "2027-02-01": [
    {
      topic: "Exploring GSoC organizations",
      category: "Org Exploration",
      title: "Phase 2 Orientation & Evaluation Rubric Setup",
      description:
        "Create a comparison matrix (tech stack, C++ standard, build time, community responsiveness, past GSoC ideas) for exploration targets.",
      estimated_minutes: 50,
      priority: "high",
    },
    {
      topic: "Exploring GSoC organizations",
      category: "Org Exploration",
      title: "Explore KDE: Ecosystem, Qt/C++ Stack & Craft/kdesrc-build",
      description:
        "Research KDE frameworks, C++/Qt modules (KDevelop, Krita, Okular, KDE Frameworks), and past GSoC project archives.",
      estimated_minutes: 70,
      priority: "high",
    },
  ],
  "2027-02-02": [
    {
      topic: "Exploring GSoC organizations",
      category: "Org Exploration",
      title: "Explore KDE: Browse Repos & Developer Documentation",
      description:
        "Inspect KDE Invent repositories, coding conventions, CMake structure, and 'junior-jobs' issue tags.",
      estimated_minutes: 75,
      priority: "medium",
    },
    {
      topic: "Modern C++",
      category: "DSA",
      title: "Maintain C++ Sharpness: 1 Graph/Tree Problem",
      description:
        "Keep coding fluency high with 1 timed medium C++ problem and clean unit test.",
      estimated_minutes: 45,
      priority: "low",
    },
  ],
  "2027-02-03": [
    {
      topic: "Exploring GSoC organizations",
      category: "Org Exploration",
      title: "Explore Blender: C/C++ Core Architecture & Modules",
      description:
        "Study Blender's C/C++ codebase layout (source/blender, Cycles, Geometry Nodes), build docs, and past GSoC ideas.",
      estimated_minutes: 80,
      priority: "high",
    },
    {
      topic: "Exploring GSoC organizations",
      category: "Org Exploration",
      title: "Blender Developer Portal & Good First Issues Survey",
      description:
        "Browse projects.blender.org, check 'Good First Issue' tags, and note domain math/graphics prerequisites.",
      estimated_minutes: 40,
      priority: "medium",
    },
  ],
  "2027-02-04": [
    {
      topic: "Exploring GSoC organizations",
      category: "Org Exploration",
      title: "Explore FreeCAD: C++/Python Hybrid CAD Architecture",
      description:
        "Investigate FreeCAD's C++ core (App/Gui, OpenCASCADE, Coin3D, Qt) and recent GSoC project scopes.",
      estimated_minutes: 75,
      priority: "high",
    },
    {
      topic: "CMake and build systems",
      category: "CMake & Build",
      title: "Review Large-Scale CMake Presets & Dependency Trees",
      description:
        "Inspect FreeCAD/Blender CMakeLists patterns (ccache, ninja, modular options) to prepare for fast local builds.",
      estimated_minutes: 45,
      priority: "medium",
    },
  ],
  "2027-02-05": [
    {
      topic: "Exploring GSoC organizations",
      category: "Org Exploration",
      title: "Explore LLVM: Compiler Infrastructure & Subprojects",
      description:
        "Survey LLVM IR, Clang, LLD, MLIR, and libc++; review LLVM's 'Getting Started' and past GSoC project listings.",
      estimated_minutes: 80,
      priority: "high",
    },
    {
      topic: "Modern C++",
      category: "Modern C++",
      title: "Study LLVM Coding Standards & ADT Patterns",
      description:
        "Read LLVM Programmer's Manual (SmallVector, StringRef, Expected/Error, RTTI-free dyn_cast).",
      estimated_minutes: 40,
      priority: "medium",
    },
  ],
  "2027-02-06": [
    {
      topic: "Exploring GSoC organizations",
      category: "Org Exploration",
      title: "Weekend Deep Dive: Compare KDE, Blender, FreeCAD & LLVM",
      description:
        "Fill comparison matrix scores (domain excitement, build complexity, mentorship culture) and log key pros/cons.",
      estimated_minutes: 90,
      priority: "high",
    },
  ],
  "2027-02-07": [
    {
      topic: "Data Structures and Algorithms",
      category: "Review",
      title: "Lighter Review: C++ Algorithms & Exploration Notes",
      description:
        "Solve 1 geometry/graph warm-up problem and refine your personal learning goals for Week 2 exploration.",
      estimated_minutes: 75,
      priority: "low",
    },
  ],
  "2027-02-08": [
    {
      topic: "Exploring GSoC organizations",
      category: "Org Exploration",
      title: "Explore CGAL: Computational Geometry Algorithms Library",
      description:
        "Explore CGAL's generic C++ template/concepts design, traits classes, mesh/polygon packages, and past GSoC projects.",
      estimated_minutes: 80,
      priority: "high",
    },
    {
      topic: "Modern C++",
      category: "Modern C++",
      title: "Generic Programming & Traits Pattern Review",
      description:
        "Practice writing policy/traits classes in C++20 to understand CGAL-style generic libraries.",
      estimated_minutes: 40,
      priority: "medium",
    },
  ],
  "2027-02-09": [
    {
      topic: "Exploring GSoC organizations",
      category: "Org Exploration",
      title: "Explore GNU Radio: DSP Blocks & C++/Python Bindings",
      description:
        "Study GNU Radio's C++ signal-processing blocks, VOLK SIMD kernels, pybind11 bindings, and GSoC archives.",
      estimated_minutes: 80,
      priority: "high",
    },
    {
      topic: "Unit testing using GoogleTest",
      category: "Testing (GoogleTest)",
      title: "Inspect Test Suites Across Target Orgs",
      description:
        "Compare how LLVM (lit/GTest), Blender (GTest), and GNU Radio structure unit & regression tests.",
      estimated_minutes: 40,
      priority: "medium",
    },
  ],
  "2027-02-10": [
    {
      topic: "Exploring GSoC organizations",
      category: "Org Exploration",
      title: "Compare Technologies & Prerequisites Across All 6 Targets",
      description:
        "Map each target (KDE, Blender, FreeCAD, LLVM, CGAL, GNU Radio) to your C++ strengths and identify skill gaps.",
      estimated_minutes: 75,
      priority: "high",
    },
    {
      topic: "Exploring GSoC organizations",
      category: "Org Exploration",
      title: "Check Community Activity & PR Turnaround Metrics",
      description:
        "Review recent commit velocity, Discourse/Matrix/Zulip channels, and contributor onboarding docs for all 6 orgs.",
      estimated_minutes: 45,
      priority: "medium",
    },
  ],
  "2027-02-11": [
    {
      topic: "Exploring GSoC organizations",
      category: "Org Exploration",
      title: "Trial Build Investigation: Top 2 Exploration Candidates",
      description:
        "Inspect hardware/RAM/disk requirements and dependency lists for building your top 2 exploration targets locally.",
      estimated_minutes: 75,
      priority: "high",
    },
    {
      topic: "Linux and terminal",
      category: "Linux & Terminal",
      title: "Configure ccache & Parallel Build Environment",
      description:
        "Install/configure ccache and verify disk space & Ninja job settings for large C++ builds.",
      estimated_minutes: 45,
      priority: "medium",
    },
  ],
  "2027-02-12": [
    {
      topic: "Exploring GSoC organizations",
      category: "Org Exploration",
      title: "Read Historical GSoC Proposals & Final Reports",
      description:
        "Study 4-5 accepted GSoC proposals from past years in C++ orgs to understand scope, deliverables, and technical depth.",
      estimated_minutes: 80,
      priority: "high",
    },
    {
      topic: "Data Structures and Algorithms",
      category: "DSA",
      title: "Domain-Relevant C++ Problem Practice",
      description:
        "Solve 1 spatial/graph/parsing problem aligned with your top explored domains.",
      estimated_minutes: 40,
      priority: "low",
    },
  ],
  "2027-02-13": [
    {
      topic: "Exploring GSoC organizations",
      category: "Org Exploration",
      title: "Preliminary Shortlist: Rank Top 3 Exploration Targets",
      description:
        "Finalize your pre-announcement shortlist with specific sub-modules of interest and questions to investigate once orgs announce.",
      estimated_minutes: 90,
      priority: "high",
    },
  ],
  "2027-02-14": [
    {
      topic: "Modern C++",
      category: "Review",
      title: "Lighter Review: C++ Debugging & Testing Refresher",
      description:
        "Review GDB commands, CMake flags, and Git rebase workflow before official org announcements.",
      estimated_minutes: 75,
      priority: "low",
    },
  ],
  "2027-02-15": [
    {
      topic: "Exploring GSoC organizations",
      category: "Org Exploration",
      title: "Audit Target Org Issue Trackers for Active Maintainers",
      description:
        "Identify responsive maintainers, recent PR review comments, and active contributor guides in your shortlisted orgs.",
      estimated_minutes: 70,
      priority: "high",
    },
    {
      topic: "Open-source contribution",
      category: "Open Source",
      title: "Read Contributor Licensing & Style Guidelines",
      description:
        "Check CLA/DCO requirements, commit formatting, and clang-format configs for shortlisted repositories.",
      estimated_minutes: 50,
      priority: "medium",
    },
  ],
  "2027-02-16": [
    {
      topic: "Exploring GSoC organizations",
      category: "Org Exploration",
      title: "Compare Project Idea Themes & Complexity Tiers",
      description:
        "Analyze 175h vs 350h project expectations from past cycles to calibrate realistic deliverables.",
      estimated_minutes: 65,
      priority: "medium",
    },
    {
      topic: "Modern C++",
      category: "Modern C++",
      title: "Read Real C++ Subsystem Code (45-min Code Reading)",
      description:
        "Pick one small module in a shortlisted repo and trace its classes, tests, and build targets.",
      estimated_minutes: 55,
      priority: "medium",
    },
  ],
  "2027-02-17": [
    {
      topic: "Exploring GSoC organizations",
      category: "Org Exploration",
      title: "Phase 2 Wrap-Up: Ready for Official GSoC Org Announcement",
      description:
        "Consolidate your shortlist notes and checklist so you can evaluate officially accepted GSoC 2027 orgs immediately tomorrow.",
      estimated_minutes: 90,
      priority: "high",
    },
  ],

  // ================= PHASE 3: FEBRUARY 18 - 28 =================
  "2027-02-18": [
    {
      topic: "Exploring GSoC organizations",
      category: "Org Selection",
      title: "Review Officially Announced GSoC 2027 Organizations",
      description:
        "Check the official GSoC 2027 accepted organizations list; cross-check which of your explored C++ targets were accepted.",
      estimated_minutes: 75,
      priority: "critical",
    },
    {
      topic: "Exploring GSoC organizations",
      category: "Org Selection",
      title: "Discover New C++ Accepted Organizations",
      description:
        "Filter accepted organizations by C/C++ tag and flag any compelling new orgs alongside your shortlist.",
      estimated_minutes: 45,
      priority: "high",
    },
  ],
  "2027-02-19": [
    {
      topic: "Exploring GSoC organizations",
      category: "Org Selection",
      title: "Deep-Read Official Project Ideas Lists (Top 4 Orgs)",
      description:
        "Read every C++ project idea across your top 4 accepted organizations; note required skills, mentors, and expected outcomes.",
      estimated_minutes: 90,
      priority: "critical",
    },
    {
      topic: "Exploring GSoC organizations",
      category: "Org Selection",
      title: "Join Community Channels (Matrix/Zulip/Discord/Discourse)",
      description:
        "Join official channels, read pinned GSoC contributor guidelines, and observe ongoing technical discussions.",
      estimated_minutes: 30,
      priority: "high",
    },
  ],
  "2027-02-20": [
    {
      topic: "Exploring GSoC organizations",
      category: "Org Selection",
      title: "Narrow Selection to Top 2 Official Organizations",
      description:
        "Score accepted organizations on idea alignment, your C++ readiness, mentor availability, and PR responsiveness.",
      estimated_minutes: 90,
      priority: "high",
    },
  ],
  "2027-02-21": [
    {
      topic: "Open-source contribution",
      category: "Review",
      title: "Lighter Review: Organize Org Links, Ideas & Mentor Contacts",
      description:
        "Consolidate repo URLs, issue trackers, build instructions, and project idea links for your top 2 orgs.",
      estimated_minutes: 75,
      priority: "low",
    },
  ],
  "2027-02-22": [
    {
      topic: "Open-source contribution",
      category: "Org Selection",
      title: "Clone & Inspect Repository #1 Architecture",
      description:
        "Clone your #1 target repository, map its directory structure, CMake entry points, and subsystem boundaries.",
      estimated_minutes: 80,
      priority: "high",
    },
    {
      topic: "Open-source contribution",
      category: "Org Selection",
      title: "Identify 3-5 Beginner-Friendly Issues in Org #1",
      description:
        "Search 'good first issue', 'easyhack', or 'beginner' labels; verify issues are unclaimed and reproducible.",
      estimated_minutes: 40,
      priority: "high",
    },
  ],
  "2027-02-23": [
    {
      topic: "Open-source contribution",
      category: "Org Selection",
      title: "Clone & Inspect Repository #2 Architecture",
      description:
        "Clone your #2 backup organization repository, review its build docs, and inspect its test runner.",
      estimated_minutes: 75,
      priority: "high",
    },
    {
      topic: "Open-source contribution",
      category: "Org Selection",
      title: "Identify Beginner-Friendly Issues in Org #2",
      description:
        "Shortlist 2-3 starter issues in Org #2 so you have a strong backup if Org #1 is oversubscribed.",
      estimated_minutes: 45,
      priority: "medium",
    },
  ],
  "2027-02-24": [
    {
      topic: "Open-source contribution",
      category: "Org Selection",
      title: "Trace Code Paths for Top 2 Project Ideas",
      description:
        "Locate exact source files, interfaces, and existing tests touched by your favorite project ideas in Org #1.",
      estimated_minutes: 80,
      priority: "high",
    },
    {
      topic: "Git and GitHub",
      category: "Git & GitHub",
      title: "Fork Setup & Upstream Sync for Selected Repos",
      description:
        "Configure personal fork remotes, branch protections, and pre-commit/clang-format hooks.",
      estimated_minutes: 40,
      priority: "medium",
    },
  ],
  "2027-02-25": [
    {
      topic: "Open-source contribution",
      category: "Org Selection",
      title: "Prepare Environment & Dependencies for Local Build",
      description:
        "Install required system libraries/SDKs for your primary org repository and verify compiler/CMake versions.",
      estimated_minutes: 80,
      priority: "high",
    },
    {
      topic: "Exploring GSoC organizations",
      category: "Org Selection",
      title: "Introduce Yourself Professionally in Community Channel",
      description:
        "Draft a concise intro mentioning your C++ background, project idea interest, and starter issue you're reproducing.",
      estimated_minutes: 40,
      priority: "medium",
    },
  ],
  "2027-02-26": [
    {
      topic: "Open-source contribution",
      category: "Org Selection",
      title: "Analyze Existing PRs & Maintainer Review Feedback",
      description:
        "Read 5 recently merged PRs in your target subsystem to mirror code style, test expectations, and commit tone.",
      estimated_minutes: 75,
      priority: "medium",
    },
    {
      topic: "Unit testing using GoogleTest",
      category: "Testing (GoogleTest)",
      title: "Map How Target Repo Runs Unit & Integration Tests",
      description:
        "Document the exact ctest / test-runner command for running fast single-file tests during iteration.",
      estimated_minutes: 45,
      priority: "medium",
    },
  ],
  "2027-02-27": [
    {
      topic: "Exploring GSoC organizations",
      category: "Org Selection",
      title: "Commit to Primary Organization & Top 2 Starter Issues",
      description:
        "Finalize your #1 organization choice based on codebase fit and community clarity; pick your first issue to solve.",
      estimated_minutes: 90,
      priority: "critical",
    },
  ],
  "2027-02-28": [
    {
      topic: "Open-source contribution",
      category: "Review",
      title: "Phase 3 Review & Contribution Sprint Plan",
      description:
        "Lighter review: confirm repository readiness and outline Week 1 contribution milestones for March.",
      estimated_minutes: 75,
      priority: "low",
    },
  ],

  // ================= PHASE 4: MARCH 1 - 14 =================
  "2027-03-01": [
    {
      topic: "Open-source contribution",
      category: "Open Source",
      title: "Build Primary Repository Locally (Debug + Tests)",
      description:
        "Run full CMake + Ninja build with ccache; verify binary launches and baseline unit tests execute cleanly.",
      estimated_minutes: 90,
      priority: "critical",
    },
    {
      topic: "Debugging using GDB",
      category: "Debugging (GDB)",
      title: "Attach GDB to Local Build & Verify Symbols",
      description:
        "Confirm debug symbols work by setting a breakpoint in your target subsystem and inspecting state.",
      estimated_minutes: 30,
      priority: "medium",
    },
  ],
  "2027-03-02": [
    {
      topic: "Open-source contribution",
      category: "Open Source",
      title: "Understand Target Subsystem Architecture",
      description:
        "Draw a quick call-flow / class diagram of the subsystem relevant to your chosen starter issue and GSoC idea.",
      estimated_minutes: 70,
      priority: "high",
    },
    {
      topic: "Open-source contribution",
      category: "Open Source",
      title: "Reproduce Beginner-Friendly Issue #1 Locally",
      description:
        "Create a minimal reproduction test case or steps confirming the bug/feature behavior on main.",
      estimated_minutes: 50,
      priority: "high",
    },
  ],
  "2027-03-03": [
    {
      topic: "Open-source contribution",
      category: "Open Source",
      title: "Implement Fix for Issue #1 + Add Regression Test",
      description:
        "Write clean, minimal C++ fix following repo conventions; add unit tests covering edge cases.",
      estimated_minutes: 90,
      priority: "critical",
    },
    {
      topic: "Modern C++",
      category: "Modern C++",
      title: "Run clang-format, Sanitizer & Full Test Suite",
      description:
        "Ensure zero formatting diffs, zero compiler warnings, and all related tests pass locally.",
      estimated_minutes: 30,
      priority: "high",
    },
  ],
  "2027-03-04": [
    {
      topic: "Open-source contribution",
      category: "Open Source",
      title: "Submit Pull Request #1 with Clear Technical Summary",
      description:
        "Open PR #1 with problem statement, root cause, design choice, and test verification output.",
      estimated_minutes: 60,
      priority: "critical",
    },
    {
      topic: "Open-source contribution",
      category: "Open Source",
      title: "Triage & Reproduce Beginner-Friendly Issue #2",
      description:
        "Select a second small issue in a closely related module and reproduce it locally while PR #1 awaits review.",
      estimated_minutes: 60,
      priority: "high",
    },
  ],
  "2027-03-05": [
    {
      topic: "Open-source contribution",
      category: "Open Source",
      title: "Address PR #1 Review Feedback / CI Checks",
      description:
        "Check CI pipeline results, respond thoughtfully to maintainer comments, and push requested refinements.",
      estimated_minutes: 60,
      priority: "high",
    },
    {
      topic: "Open-source contribution",
      category: "Open Source",
      title: "Implement Fix & Tests for Issue #2",
      description:
        "Develop fix for Issue #2, write unit tests, and verify incremental build.",
      estimated_minutes: 60,
      priority: "high",
    },
  ],
  "2027-03-06": [
    {
      topic: "Open-source contribution",
      category: "Open Source",
      title: "Weekend Sprint: Polish & Submit PR #2",
      description:
        "Run formatting/lint checks, finalize test cases, and open PR #2.",
      estimated_minutes: 90,
      priority: "high",
    },
  ],
  "2027-03-07": [
    {
      topic: "Open-source contribution",
      category: "Review",
      title: "Lighter Review: Summarize Learnings from First 2 PRs",
      description:
        "Document architectural insights, build quirks, and mentor feedback from your first week of contributions.",
      estimated_minutes: 75,
      priority: "low",
    },
  ],
  "2027-03-08": [
    {
      topic: "Open-source contribution",
      category: "Open Source",
      title: "Communicate with Community & Potential Mentors",
      description:
        "Ask focused, well-researched architectural questions about your target GSoC project idea in the community channel.",
      estimated_minutes: 55,
      priority: "high",
    },
    {
      topic: "Open-source contribution",
      category: "Open Source",
      title: "Study Related Subsystem Code for GSoC Project Idea",
      description:
        "Trace interfaces, data structures, and performance constraints directly tied to the GSoC idea you want to propose.",
      estimated_minutes: 65,
      priority: "high",
    },
  ],
  "2027-03-09": [
    {
      topic: "Open-source contribution",
      category: "Open Source",
      title: "Pick Issue #3 Directly Relevant to Target Project Idea",
      description:
        "Find an open bug, missing test, or small enhancement inside the exact subsystem of your GSoC idea.",
      estimated_minutes: 70,
      priority: "high",
    },
    {
      topic: "Open-source contribution",
      category: "Open Source",
      title: "Follow Up on Open PRs (#1 / #2)",
      description:
        "Rebase onto latest main if needed and respond promptly to any remaining reviewer notes.",
      estimated_minutes: 50,
      priority: "high",
    },
  ],
  "2027-03-10": [
    {
      topic: "Open-source contribution",
      category: "Open Source",
      title: "Develop & Test Fix for Subsystem Issue #3",
      description:
        "Implement the improvement with solid C++ error handling and unit/integration tests.",
      estimated_minutes: 90,
      priority: "high",
    },
    {
      topic: "Debugging using GDB",
      category: "Debugging (GDB)",
      title: "Verify Edge Cases & Memory Safety on Issue #3",
      description:
        "Run under GDB/Sanitizers to confirm zero regressions or memory leaks.",
      estimated_minutes: 30,
      priority: "medium",
    },
  ],
  "2027-03-11": [
    {
      topic: "Open-source contribution",
      category: "Open Source",
      title: "Submit PR #3 & Share Design Notes with Mentor",
      description:
        "Open PR #3 and note your observations on subsystem constraints to demonstrate deep readiness to mentors.",
      estimated_minutes: 65,
      priority: "critical",
    },
    {
      topic: "Open-source contribution",
      category: "Open Source",
      title: "Review Another Contributor's PR or Help on Issue Tracker",
      description:
        "Practice constructive code reading/testing on a peer PR or help confirm an unverified bug report.",
      estimated_minutes: 55,
      priority: "medium",
    },
  ],
  "2027-03-12": [
    {
      topic: "Project proposal preparation",
      category: "Proposal Prep",
      title: "Confirm Potential Mentors & Clarify Project Scope",
      description:
        "Discuss stretch goals vs core deliverables with mentors so your upcoming proposal matches their expectations.",
      estimated_minutes: 60,
      priority: "high",
    },
    {
      topic: "Open-source contribution",
      category: "Open Source",
      title: "Iterate on Open PR Reviews",
      description:
        "Address any feedback on PR #2/#3 cleanly with small, well-tested commits.",
      estimated_minutes: 60,
      priority: "high",
    },
  ],
  "2027-03-13": [
    {
      topic: "Open-source contribution",
      category: "Open Source",
      title: "Weekend Prototype: Small Proof-of-Concept for Project Idea",
      description:
        "Build a tiny local branch prototype validating key assumptions of your target GSoC project idea.",
      estimated_minutes: 90,
      priority: "high",
    },
  ],
  "2027-03-14": [
    {
      topic: "Project proposal preparation",
      category: "Review",
      title: "Phase 4 Review: Collect PR Links & Prototype Findings",
      description:
        "Lighter review: compile all merged/open PR URLs, issue links, and PoC findings for your proposal.",
      estimated_minutes: 75,
      priority: "low",
    },
  ],

  // ================= PHASE 5: MARCH 15 - 30 =================
  "2027-03-15": [
    {
      topic: "Project proposal preparation",
      category: "Proposal Prep",
      title: "Lock Final Project Idea & Gather All Requirements",
      description:
        "Finalize your single GSoC project idea, project size (175h/350h), functional requirements, and non-goals.",
      estimated_minutes: 75,
      priority: "critical",
    },
    {
      topic: "Project proposal preparation",
      category: "Proposal Prep",
      title: "Create Proposal Skeleton Using Organization Template",
      description:
        "Set up your proposal doc with sections: Abstract, Motivation, Architecture, Deliverables, Timeline, Bio & PRs.",
      estimated_minutes: 45,
      priority: "high",
    },
  ],
  "2027-03-16": [
    {
      topic: "Project proposal preparation",
      category: "Proposal Prep",
      title: "Draft Problem Statement & Current Architecture Analysis",
      description:
        "Write clear technical background referencing exact C++ files, bottlenecks, and design constraints in the repo.",
      estimated_minutes: 80,
      priority: "critical",
    },
    {
      topic: "Open-source contribution",
      category: "Open Source",
      title: "Maintain PR Momentum (Review Follow-Ups)",
      description:
        "Check open PRs and resolve any remaining review nits to maximize merged contributions before deadline.",
      estimated_minutes: 40,
      priority: "medium",
    },
  ],
  "2027-03-17": [
    {
      topic: "Project proposal preparation",
      category: "Proposal Prep",
      title: "Design Technical Architecture & Class/API Interfaces",
      description:
        "Draft proposed C++ classes, APIs, data structures, error-handling strategy, and sequence diagrams.",
      estimated_minutes: 90,
      priority: "critical",
    },
    {
      topic: "Project proposal preparation",
      category: "Proposal Prep",
      title: "Document Alternatives Considered & Tradeoffs",
      description:
        "Explain why your chosen approach is safer/faster/more maintainable than alternative designs.",
      estimated_minutes: 30,
      priority: "medium",
    },
  ],
  "2027-03-18": [
    {
      topic: "Project proposal preparation",
      category: "Proposal Prep",
      title: "Define Concrete Deliverables & Testing Strategy",
      description:
        "Break deliverables into verifiable milestones with GoogleTest/CTest coverage, docs, and benchmark targets.",
      estimated_minutes: 75,
      priority: "critical",
    },
    {
      topic: "Project proposal preparation",
      category: "Proposal Prep",
      title: "Add Code Snippets / Prototype Evidence to Proposal",
      description:
        "Embed concise C++ interface snippets and findings from your March 13 PoC to prove feasibility.",
      estimated_minutes: 45,
      priority: "high",
    },
  ],
  "2027-03-19": [
    {
      topic: "Project proposal preparation",
      category: "Proposal Prep",
      title: "Prepare Detailed Week-by-Week Development Timeline",
      description:
        "Map Community Bonding, Phase 1, Midterm, Phase 2, Final Week, buffer days, and exam/college commitments.",
      estimated_minutes: 80,
      priority: "critical",
    },
    {
      topic: "Project proposal preparation",
      category: "Proposal Prep",
      title: "Write Contributor Bio, Past Contributions & Availability",
      description:
        "Link your merged/open PRs, Phase 1 C++20 project, weekly hours commitment, and Asia/Kolkata timezone overlap.",
      estimated_minutes: 40,
      priority: "high",
    },
  ],
  "2027-03-20": [
    {
      topic: "Project proposal preparation",
      category: "Proposal Prep",
      title: "Weekend Full Read-Through & Self-Critique (Draft v1)",
      description:
        "Check technical accuracy, scope realism, risk mitigation plan, and clarity; tighten vague sentences.",
      estimated_minutes: 90,
      priority: "high",
    },
  ],
  "2027-03-21": [
    {
      topic: "Project proposal preparation",
      category: "Review",
      title: "Lighter Review: Format Proposal & Verify All Links",
      description:
        "Ensure diagrams are readable, code blocks are formatted cleanly, and every GitHub/PR link works.",
      estimated_minutes: 75,
      priority: "low",
    },
  ],
  "2027-03-22": [
    {
      topic: "Project proposal preparation",
      category: "Proposal Prep",
      title: "Share Draft Proposal for Mentor & Community Feedback",
      description:
        "Submit draft link via GSoC portal (as draft) or community-approved channel and politely request mentor review.",
      estimated_minutes: 60,
      priority: "critical",
    },
    {
      topic: "Open-source contribution",
      category: "Open Source",
      title: "Polish Any Pending PRs in Target Repository",
      description:
        "Keep showing reliable engagement while mentors review your draft proposal.",
      estimated_minutes: 60,
      priority: "medium",
    },
  ],
  "2027-03-23": [
    {
      topic: "Project proposal preparation",
      category: "Proposal Prep",
      title: "Incorporate First Round of Mentor Feedback",
      description:
        "Refine architecture, deliverables, and risk plans based on mentor comments; ask clarifying follow-ups.",
      estimated_minutes: 80,
      priority: "critical",
    },
    {
      topic: "Project proposal preparation",
      category: "Proposal Prep",
      title: "Validate Timeline Buffers & Edge-Case Scope",
      description:
        "Verify every milestone has realistic review/test buffer so midterm & final evaluations are low-risk.",
      estimated_minutes: 40,
      priority: "high",
    },
  ],
  "2027-03-24": [
    {
      topic: "Project proposal preparation",
      category: "Proposal Prep",
      title: "Strengthen Risk Mitigation & Contingency Sections",
      description:
        "Explicitly document technical risks (API changes, perf regressions, dependency issues) and fallback plans.",
      estimated_minutes: 70,
      priority: "high",
    },
    {
      topic: "Project proposal preparation",
      category: "Proposal Prep",
      title: "Peer Review & Technical Clarity Pass",
      description:
        "Ask a trusted peer or review aloud for readability, active voice, and zero unexplained jargon.",
      estimated_minutes: 50,
      priority: "medium",
    },
  ],
  "2027-03-25": [
    {
      topic: "Project proposal preparation",
      category: "Proposal Prep",
      title: "Incorporate Second Round of Mentor Feedback",
      description:
        "Resolve all open review comments on your Google Doc / portal draft and thank mentors for feedback.",
      estimated_minutes: 75,
      priority: "critical",
    },
    {
      topic: "Project proposal preparation",
      category: "Proposal Prep",
      title: "Double-Check GSoC Official Eligibility & Portal Fields",
      description:
        "Verify GSoC portal profile, enrollment/eligibility docs, and org-specific questionnaire items.",
      estimated_minutes: 45,
      priority: "high",
    },
  ],
  "2027-03-26": [
    {
      topic: "Project proposal preparation",
      category: "Proposal Prep",
      title: "Produce Clean Final PDF & Verify Formatting",
      description:
        "Export final PDF, verify page breaks, clickable links, table alignment, and readable diagrams.",
      estimated_minutes: 70,
      priority: "critical",
    },
    {
      topic: "Project proposal preparation",
      category: "Proposal Prep",
      title: "Final Proofread: Grammar, Metrics & PR Evidence",
      description:
        "Update PR merge statuses and run a thorough line-by-line proofread.",
      estimated_minutes: 50,
      priority: "high",
    },
  ],
  "2027-03-27": [
    {
      topic: "Project proposal preparation",
      category: "Proposal Prep",
      title: "Weekend Pre-Submission Audit & Backup",
      description:
        "Upload final PDF draft to GSoC portal, verify download preview works, and keep local/cloud backups.",
      estimated_minutes: 90,
      priority: "critical",
    },
  ],
  "2027-03-28": [
    {
      topic: "Project proposal preparation",
      category: "Review",
      title: "Lighter Review: Early Final Submission (Beat Deadline Traffic)",
      description:
        "Submit your official final PDF proposal on the GSoC portal early to avoid last-day portal outages.",
      estimated_minutes: 75,
      priority: "critical",
    },
  ],
  "2027-03-29": [
    {
      topic: "Project proposal preparation",
      category: "Proposal Prep",
      title: "Post-Submission Verification & Mentor Confirmation",
      description:
        "Verify portal shows 'Submitted' status, confirm PDF renders properly, and notify mentor concisely.",
      estimated_minutes: 60,
      priority: "high",
    },
    {
      topic: "Open-source contribution",
      category: "Open Source",
      title: "Continue Light Open-Source Engagement",
      description:
        "Respond to any PR reviews in your target repo to stay active during application review.",
      estimated_minutes: 60,
      priority: "medium",
    },
  ],
  "2027-03-30": [
    {
      topic: "Project proposal preparation",
      category: "Proposal Prep",
      title: "Application Deadline Check & GSoC 2027 Prep Celebration",
      description:
        "Final confirmation before deadline cutoff that all proposal fields & PDF attachments are locked and archived.",
      estimated_minutes: 60,
      priority: "critical",
    },
    {
      topic: "Open-source contribution",
      category: "Review",
      title: "Archive Preparation Notes & Next-Step Roadmap",
      description:
        "Export your GSoC 2027 Preparation Tracker CSV and plan post-application open-source contributions.",
      estimated_minutes: 45,
      priority: "medium",
    },
  ],
};

function resolvePhaseNumber(dateStr: string): number {
  for (const phase of PREPARATION_PHASES) {
    if (dateStr >= phase.start_date && dateStr <= phase.end_date) {
      return phase.phase_number;
    }
  }
  return 1;
}

export function generatePreparationSchedule(): CurriculumTaskTemplate[] {
  const allDates = enumerateDates(GSOC_START_DATE, GSOC_DEADLINE_DATE);
  const templates: CurriculumTaskTemplate[] = [];

  for (const dateStr of allDates) {
    const dayOfWeek = getDayOfWeekName(dateStr);
    const phaseNumber = resolvePhaseNumber(dateStr);
    const seeds = DAILY_BLUEPRINTS[dateStr];

    if (!seeds || seeds.length === 0) {
      const weekend = isWeekendDate(dateStr);
      templates.push({
        seed_key: `${dateStr}_1`,
        phase_number: phaseNumber,
        scheduled_date: dateStr,
        original_scheduled_date: dateStr,
        day_of_week: dayOfWeek,
        topic: "Modern C++",
        category: weekend ? "Review" : "Modern C++",
        title: weekend ? "Weekend Consolidation & Practice" : "Focused C++ & GSoC Practice",
        description: "Review recent topics, consolidate notes, and complete practical exercises.",
        estimated_minutes: weekend ? 75 : 120,
        priority: weekend ? "low" : "medium",
      });
      continue;
    }

    seeds.forEach((seed, idx) => {
      templates.push({
        seed_key: `${dateStr}_${idx + 1}`,
        phase_number: phaseNumber,
        scheduled_date: dateStr,
        original_scheduled_date: dateStr,
        day_of_week: dayOfWeek,
        topic: seed.topic,
        category: seed.category,
        title: seed.title,
        description: seed.description,
        estimated_minutes: seed.estimated_minutes,
        priority: seed.priority,
      });
    });
  }

  return templates;
}
