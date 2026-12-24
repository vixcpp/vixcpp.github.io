import { readFile, readdir, mkdtemp, writeFile, rm } from 'node:fs/promises';
import { join, relative, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';

const site = resolve(import.meta.dirname, '..');
const vixSource = resolve(site, '../../vix');
const include = join(vixSource, 'standard/include');
const enRoot = join(site, 'src/content/docs/standard/completion');
const frRoot = join(site, 'src/translations/fr/docs/standard/completion');
const workspace = await mkdtemp(join(tmpdir(), 'vix-completion-docs-'));

function run(program, args, options = {}) {
  const result = spawnSync(program, args, { cwd: workspace, encoding: 'utf8', timeout: 60000, ...options });
  assert.ifError(result.error);
  return result;
}

async function files(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  return (await Promise.all(entries.map(async (entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? files(path) : path.endsWith('.md') ? [path] : [];
  }))).flat();
}

function examples(markdown) {
  return [...markdown.matchAll(/```cpp\n([\s\S]*?)\n```\n\n\*\*Terminal\*\*\n\n```console\n\$ vix main\.cpp\n([\s\S]*?)\n```/g)]
    .map((match) => ({ code: match[1], output: match[2] }));
}

let programs = 0;
let compileRejects = 0;
let contractTerminations = 0;
try {
  const existing = run('g++', ['-std=c++20', '-Wall', '-Wextra', '-Werror', '-pthread', '-I', include,
    join(vixSource, 'standard/tests/completion_test.cpp'), '-o', join(workspace, 'existing')]);
  assert.equal(existing.status, 0, existing.stderr);
  assert.equal(run(join(workspace, 'existing'), []).status, 0);

  await writeFile(join(workspace, 'matrix.cpp'), `#include <vix/Completion.hpp>
#include <memory>
#include <stdexcept>
#include <string>
#include <type_traits>
#include <utility>
#include <vector>

struct ThrowMove
{
    static inline bool fail = false;
    int value;
    explicit ThrowMove(int n) : value(n) {}
    ThrowMove(const ThrowMove&) = delete;
    ThrowMove(ThrowMove&& other)
    {
        if (fail) throw std::runtime_error("move failed");
        value = other.value;
    }
};

int main()
{
    static_assert(!std::is_default_constructible_v<vix::Completion<int>>);
    static_assert(!std::is_copy_constructible_v<vix::Completion<std::unique_ptr<int>>>);
    static_assert(!std::is_copy_assignable_v<vix::Completion<int>>);
    static_assert(!std::is_move_assignable_v<vix::Completion<int>>);
    static_assert(!std::is_copy_assignable_v<vix::Completion<void>>);
    static_assert(!noexcept(std::declval<vix::Completion<ThrowMove>&>().take()));
    vix::Completion<bool> falseValue = false;
    if (falseValue.status() != vix::CompletionStatus::Success || falseValue.value()) return 1;
    vix::Completion<std::vector<int>> numbers = std::vector<int>{1, 2};
    if (numbers.value().size() != 2) return 9;
    vix::Completion<std::string> borrowed = std::string("borrowed");
    std::string fromLvalue = std::move(borrowed.value());
    if (fromLvalue != "borrowed" || borrowed.status() != vix::CompletionStatus::Success) return 10;
    [[maybe_unused]] const auto& stillAccessible = borrowed.value();
    vix::Completion<std::string> text = std::string("original");
    auto copy = text;
    if (copy.take() != "original" || text.value() != "original") return 2;
    auto consumedCopy = copy;
    if (consumedCopy.status() != vix::CompletionStatus::Success) return 3;
    vix::Completion<std::string> rvalue = std::string("rvalue");
    std::string fromRvalue = std::move(rvalue).value();
    if (fromRvalue != "rvalue" || rvalue.status() != vix::CompletionStatus::Success) return 11;
    vix::Completion<std::unique_ptr<int>> owned = std::make_unique<int>(7);
    auto moved = std::move(owned);
    if (*moved.take() != 7) return 4;
    vix::Result<int> result = 9;
    vix::Completion<int> fromResult = result;
    if (fromResult.value() != 9 || result.value() != 9) return 5;
    vix::Result<int> movedResult = 12;
    vix::Completion<int> movedValue = std::move(movedResult);
    if (movedValue.value() != 12 || !movedResult) return 12;
    constexpr auto identity = vix::ErrorIdentity::define<"example.completion">(1);
    const vix::Error error(identity, "failed");
    vix::Completion<int> failure = error;
    if (failure.status() != vix::CompletionStatus::Failure || failure.error().identity() != identity) return 13;
    vix::Result<int> failedResult = error;
    vix::Completion<int> copiedFailure = failedResult;
    vix::Completion<int> movedFailure = std::move(failedResult);
    if (copiedFailure.error().message() != "failed" || movedFailure.error().identity() != identity) return 14;
    vix::Result<int> item = error;
    vix::Completion<vix::Result<int>> report = std::move(item);
    if (report.status() != vix::CompletionStatus::Success || report.value()) return 15;
    vix::Result<void> voidResult = vix::Result<void>::success();
    vix::Completion<void> voidCompletion = voidResult;
    if (voidCompletion.status() != vix::CompletionStatus::Success) return 6;
    vix::Completion<void> voidFailure = error;
    vix::Completion<void> voidCancelled = vix::Completion<void>::cancelled();
    if (voidFailure.status() != vix::CompletionStatus::Failure ||
        voidCancelled.status() != vix::CompletionStatus::Cancelled) return 16;
    vix::Result<void> failedVoid = error;
    vix::Completion<void> fromFailedVoid = std::move(failedVoid);
    if (fromFailedVoid.error().identity() != identity) return 17;
    vix::Completion<ThrowMove> throwing{ThrowMove{11}};
    ThrowMove::fail = true;
    try { [[maybe_unused]] auto value = throwing.take(); return 7; }
    catch (const std::runtime_error&) {}
    if (throwing.status() != vix::CompletionStatus::Success) return 8;
    return 0;
}
`);
  for (const compiler of ['g++', 'clang++']) {
    const build = run(compiler, ['-std=c++20', '-Wall', '-Wextra', '-Werror', '-pthread', '-I', include,
      join(workspace, 'matrix.cpp'), '-o', join(workspace, `matrix-${compiler}`)]);
    assert.equal(build.status, 0, `${compiler}: ${build.stderr}`);
    assert.equal(run(join(workspace, `matrix-${compiler}`), []).status, 0);
  }

  const fault = run('g++', ['-std=c++20', '-I', include,
    join(vixSource, 'standard/tests/completion_fault_test.cpp'), '-o', join(workspace, 'fault')]);
  assert.equal(fault.status, 0, fault.stderr);
  const faultRelease = run('g++', ['-std=c++20', '-DNDEBUG', '-I', include,
    join(vixSource, 'standard/tests/completion_fault_test.cpp'), '-o', join(workspace, 'fault-release')]);
  assert.equal(faultRelease.status, 0, faultRelease.stderr);
  for (const executable of ['fault', 'fault-release']) {
    for (const mode of ['value', 'error', 'taken_value', 'second_take']) {
      assert.equal(run(join(workspace, executable), [mode]).status, 42, `${executable}: ${mode}`);
      contractTerminations++;
    }
  }

  await writeFile(join(workspace, 'more-faults.cpp'), `#include <vix/Completion.hpp>
#include <cstdlib>
#include <exception>
#include <string_view>
#include <utility>

int main(int argc, char** argv)
{
    std::set_terminate([] { std::_Exit(42); });
    if (argc != 2) return 1;
    const std::string_view mode(argv[1]);
    constexpr auto identity = vix::ErrorIdentity::define<"example.completion">(1);
    if (mode == "value-failure")
    {
        vix::Completion<int> value = vix::Error(identity);
        [[maybe_unused]] int n = value.value();
    }
    if (mode == "take-failure")
    {
        vix::Completion<int> value = vix::Error(identity);
        [[maybe_unused]] int n = value.take();
    }
    if (mode == "take-cancelled")
    {
        auto value = vix::Completion<int>::cancelled();
        [[maybe_unused]] int n = value.take();
    }
    if (mode == "error-cancelled")
    {
        auto value = vix::Completion<int>::cancelled();
        [[maybe_unused]] auto& error = value.error();
    }
    if (mode == "void-error-success")
    {
        auto value = vix::Completion<void>::success();
        [[maybe_unused]] auto& error = value.error();
    }
    if (mode == "void-error-cancelled")
    {
        auto value = vix::Completion<void>::cancelled();
        [[maybe_unused]] auto& error = value.error();
    }
    if (mode == "rvalue-consumed")
    {
        vix::Completion<int> value = 7;
        [[maybe_unused]] int n = std::move(value).value();
        [[maybe_unused]] int again = value.value();
    }
    if (mode == "copied-consumed")
    {
        vix::Completion<int> value = 7;
        [[maybe_unused]] int n = value.take();
        auto copy = value;
        [[maybe_unused]] int again = copy.take();
    }
    if (mode == "result-conversion-consumed")
    {
        vix::Result<int> value = 7;
        [[maybe_unused]] int n = value.take();
        [[maybe_unused]] vix::Completion<int> completion = value;
    }
    return 1;
}
`);
  for (const standard of ['-std=c++20', '-std=c++23']) {
    const name = `more-faults-${standard.slice(5)}`;
    const build = run('g++', [standard, '-I', include, join(workspace, 'more-faults.cpp'),
      '-o', join(workspace, name)]);
    assert.equal(build.status, 0, build.stderr);
    for (const mode of ['value-failure', 'take-failure', 'take-cancelled', 'error-cancelled',
      'void-error-success', 'void-error-cancelled', 'rvalue-consumed', 'copied-consumed',
      'result-conversion-consumed']) {
      assert.equal(run(join(workspace, name), [mode]).status, 42, `${name}: ${mode}`);
      contractTerminations++;
    }
  }

  const forbidden = [
    'vix::Completion<int> x;',
    'vix::Completion<int> x = 1; vix::Completion<int> y = 2; x = y;',
    'vix::Completion<int> x = 1; if (x) {}',
    'vix::Completion<int&> x = 1;',
    'vix::Completion<const int> x = 1;',
    'vix::Completion<volatile int> x = 1;',
    'vix::Completion<int[4]> x = vix::Completion<int[4]>::cancelled();',
    'vix::Completion<vix::Error> x = vix::Error(vix::ErrorIdentity::define<"example">(1));',
    'vix::Completion<void>::success().value();',
    'vix::Completion<void>::success().take();',
  ];
  for (const statement of forbidden) {
    await writeFile(join(workspace, 'forbidden.cpp'), `#include <vix/Completion.hpp>\nint main() { ${statement} }\n`);
    const rejected = run('g++', ['-std=c++20', '-I', include, '-fsyntax-only', join(workspace, 'forbidden.cpp')]);
    assert.notEqual(rejected.status, 0, `Unexpectedly compiled: ${statement}`);
    compileRejects++;
  }

  for (const file of await files(enRoot)) {
    const mirror = join(frRoot, relative(enRoot, file));
    const en = examples(await readFile(file, 'utf8'));
    const fr = examples(await readFile(mirror, 'utf8'));
    assert.deepEqual(fr, en, `EN/FR examples differ: ${file}`);
    for (const example of en) {
      assert.match(example.code, /int main\(/, `Incomplete program: ${file}`);
      await writeFile(join(workspace, 'main.cpp'), `${example.code}\n`);
      const cli = run('vix', ['main.cpp']);
      assert.equal(cli.status, 0, `${file}: ${cli.stderr}`);
      assert.equal(cli.stdout.trimEnd(), example.output, `${file}: Vix transcript differs`);
      const build = run('g++', ['-std=c++20', '-Wall', '-Wextra', '-Werror', '-pthread', '-I', include,
        join(workspace, 'main.cpp'), '-o', join(workspace, 'example')]);
      assert.equal(build.status, 0, `${file}: ${build.stderr}`);
      const executable = run(join(workspace, 'example'), []);
      assert.equal(executable.status, 0, `${file}: ${executable.stderr}`);
      assert.equal(executable.stdout.trimEnd(), example.output, `${file}: GCC transcript differs`);
      programs++;
    }
  }
} finally {
  await rm(workspace, { recursive: true, force: true });
}
console.log(`Completion: ${programs} bilingual examples with Vix 3.0.2 and GCC; GCC/Clang matrix, ${compileRejects} compile rejections, ${contractTerminations} isolated terminations`);
