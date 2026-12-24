#include <vix/Print.hpp>
#include <array>

int main()
{
    const std::array<int, 4> values{1, 2, 3, 4};
    int total = 0;

    for (int value : values)
    {
        total += value;
    }

    return vix::print("Total:", total) ? 0 : 1;
}
