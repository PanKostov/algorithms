#include <algorithm>
#include <array>
#include <chrono>
#include <cstdint>
#include <iomanip>
#include <iostream>
#include <random>
#include <stdexcept>
#include <vector>

using Array = std::vector<int>;

// В C++ достъпът извън масива е недефинирано поведение. Затова
// проверяваме границите и когато TypeScript би получил undefined.
Array merge1(const Array& one, const Array& two) {
    Array merged(one.size() + two.size());
    std::size_t i = 0, j = 0, k = 0;
    while (true) {
        while (i < one.size() && j < two.size() && one[i] < two[j]) {
            merged[k++] = one[i++];
        }
        if (i == one.size()) {
            while (j < two.size()) merged[k++] = two[j++];
            break;
        }
        while (j < two.size() && i < one.size() && two[j] <= one[i]) {
            merged[k++] = two[j++];
        }
        if (j == two.size()) {
            while (i < one.size()) merged[k++] = one[i++];
            break;
        }
    }
    return merged;
}

Array merge2(const Array& one, const Array& two) {
    Array merged(one.size() + two.size());
    std::size_t i = 0, j = 0, k = 0;
    while (i < one.size() && j < two.size()) {
        while (i < one.size() && j < two.size() && one[i] < two[j]) {
            merged[k++] = one[i++];
        }
        while (i < one.size() && j < two.size() && two[j] <= one[i]) {
            merged[k++] = two[j++];
        }
    }
    while (j < two.size()) merged[k++] = two[j++];
    while (i < one.size()) merged[k++] = one[i++];
    return merged;
}

Array merge3(const Array& one, const Array& two) {
    Array merged(one.size() + two.size());
    std::size_t i = 0, j = 0, k = 0;
    while (i < one.size() && j < two.size()) {
        if (one[i] < two[j]) merged[k++] = one[i++];
        else merged[k++] = two[j++];
    }
    while (j < two.size()) merged[k++] = two[j++];
    while (i < one.size()) merged[k++] = one[i++];
    return merged;
}

using MergeFunction = Array (*)(const Array&, const Array&);
struct Method { const char* name; MergeFunction run; };

void verify(const std::array<Method, 3>& methods, const Array& one, const Array& two) {
    Array expected;
    expected.reserve(one.size() + two.size());
    std::merge(one.begin(), one.end(), two.begin(), two.end(), std::back_inserter(expected));
    for (const auto& method : methods) {
        if (method.run(one, two) != expected) throw std::runtime_error("Грешен резултат от merge");
    }
}

int main() {
    constexpr int attempts = 1000;
    constexpr int rounds = 5;
    constexpr int warmup = 20;
    std::mt19937 generator(123456789);
    std::uniform_int_distribution<int> distribution(0, 999999);
    const std::array<Method, 3> methods = {{{"merge1", merge1}, {"merge2", merge2}, {"merge3", merge3}}};
    std::uint64_t checksum = 0;

    verify(methods, {}, {});
    verify(methods, {1, 2, 2}, {});
    verify(methods, {}, {1, 2, 2});
    verify(methods, {1, 2, 2, 9}, {2, 2, 3});

    for (int size = 2000; size <= 10000; size += 2000) {
        std::array<double, 3> elapsed{};
        for (int round = 0; round < rounds; ++round) {
            Array one(size), two(size);
            for (int& value : one) value = distribution(generator);
            for (int& value : two) value = distribution(generator);
            std::sort(one.begin(), one.end());
            std::sort(two.begin(), two.end());
            verify(methods, one, two);
            for (const auto& method : methods) {
                for (int i = 0; i < warmup; ++i) checksum += method.run(one, two)[0];
            }
            // Редът се измества за всеки опит; всички методи получават същите масиви.
            for (int offset = 0; offset < 3; ++offset) {
                const int index = (round + offset) % 3;
                const auto start = std::chrono::steady_clock::now();
                for (int i = 0; i < attempts; ++i) {
                    Array result = methods[index].run(one, two);
                    checksum += result[0];
                }
                const auto end = std::chrono::steady_clock::now();
                elapsed[index] += std::chrono::duration<double, std::milli>(end - start).count();
            }
        }
        std::cout << "\n" << size << " елемента във всеки масив (" << rounds
                  << " набора, " << attempts << " изпълнения на набор):\n";
        for (std::size_t i = 0; i < methods.size(); ++i) {
            std::cout << methods[i].name << ": " << std::fixed << std::setprecision(6)
                      << elapsed[i] / (rounds * attempts) << " ms средно\n";
        }
    }
    std::cout << "\nКонтролна сума: " << checksum << '\n';
}
