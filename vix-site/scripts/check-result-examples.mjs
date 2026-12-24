import { readFile, readdir, mkdtemp, writeFile, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';

const root = resolve(import.meta.dirname, '..');
const vixSource = resolve(root, '../../vix');
const include = join(vixSource, 'standard/include');
const source = join(root, 'src/content/docs/standard/results');
const french = join(root, 'src/translations/fr/docs/standard/results');

async function pages(directory) {
    const entries = await readdir(directory, { withFileTypes: true });
    return (await Promise.all(entries.map(async (entry) => {
        const file = join(directory, entry.name);
        return entry.isDirectory() ? pages(file) : entry.name.endsWith('.md') ? [file] : [];
    }))).flat();
}

function examples(markdown) {
    const found = [];
    for (const match of markdown.matchAll(/```cpp\n((?:(?!```)[\s\S])*?)\n```\n\n\*\*Terminal\*\*\n\n```console\n\$ vix main\.cpp\n((?:(?!```)[\s\S])*?)\n```/g)) {
        found.push({ code: match[1], output: match[2] });
    }
    return found;
}

const workspace = await mkdtemp(join(tmpdir(), 'vix-result-docs-'));
let checked = 0;
let rejected = 0;
let terminated = 0;
try {
    const existing = spawnSync('g++', ['-std=c++20', '-Wall', '-Wextra', '-Werror', '-pthread', '-I', include,
        join(vixSource, 'standard/tests/result_test.cpp'), '-o', join(workspace, 'result-test')],
    { encoding: 'utf8', timeout: 60000 });
    assert.equal(existing.status, 0, existing.stderr);
    const existingRun = spawnSync(join(workspace, 'result-test'), [], { encoding: 'utf8', timeout: 10000 });
    assert.equal(existingRun.status, 0, existingRun.stderr);
    const faultBuild = spawnSync('g++', ['-std=c++20', '-I', include,
        join(vixSource, 'standard/tests/result_fault_test.cpp'), '-o', join(workspace, 'result-fault')],
    { encoding: 'utf8', timeout: 60000 });
    assert.equal(faultBuild.status, 0, faultBuild.stderr);
    for (const mode of ['value', 'error', 'taken_value', 'second_take']) {
        const fault = spawnSync(join(workspace, 'result-fault'), [mode], { encoding: 'utf8', timeout: 10000 });
        assert.equal(fault.status, 42, `Contract fault ${mode}: ${fault.stderr}`);
        terminated++;
    }
    const releaseFaultBuild = spawnSync('g++', ['-std=c++20', '-DNDEBUG', '-I', include,
        join(vixSource, 'standard/tests/result_fault_test.cpp'), '-o', join(workspace, 'result-fault-release')],
    { encoding: 'utf8', timeout: 60000 });
    assert.equal(releaseFaultBuild.status, 0, releaseFaultBuild.stderr);
    for (const mode of ['value', 'error', 'taken_value', 'second_take']) {
        const fault = spawnSync(join(workspace, 'result-fault-release'), [mode], { encoding: 'utf8', timeout: 10000 });
        assert.equal(fault.status, 42, `Release contract fault ${mode}: ${fault.stderr}`);
        terminated++;
    }
    await writeFile(join(workspace, 'matrix.cpp'), `#include <vix/Result.hpp>
#include <memory>
#include <string>
#include <utility>
int main()
{
    vix::Result<std::string> original = std::string("owned");
    auto copied = original;
    if (!copied || copied.take() != "owned" || !copied || original.value() != "owned") return 1;
    auto consumedCopy = copied;
    if (!consumedCopy) return 2;
    vix::Result<std::unique_ptr<int>> resource = std::make_unique<int>(7);
    auto moved = std::move(resource);
    if (!moved || *moved.take() != 7) return 3;
    vix::Result<std::string> borrowed = std::string("borrowed");
    std::string fromReference = std::move(borrowed.value());
    if (!borrowed || fromReference != "borrowed") return 4;
    vix::Result<std::string> rvalue = std::string("rvalue");
    std::string fromRvalue = std::move(rvalue).value();
    if (!rvalue || fromRvalue != "rvalue") return 5;
    constexpr auto identity = vix::ErrorIdentity::define<"test.result">(1);
    vix::Result<int> failure = vix::Error(identity);
    vix::Error transferred = std::move(failure).error();
    if (failure || transferred.identity() != identity) return 6;
    auto empty = vix::Result<void>::success();
    auto emptyCopy = empty;
    return emptyCopy ? 0 : 7;
}
`);
    const matrixBuild = spawnSync('g++', ['-std=c++20', '-Wall', '-Wextra', '-Werror', '-I', include,
        join(workspace, 'matrix.cpp'), '-o', join(workspace, 'matrix')],
    { encoding: 'utf8', timeout: 60000 });
    assert.equal(matrixBuild.status, 0, matrixBuild.stderr);
    const matrixRun = spawnSync(join(workspace, 'matrix'), [], { encoding: 'utf8', timeout: 10000 });
    assert.equal(matrixRun.status, 0, matrixRun.stderr);
    for (const fixture of ['invalid_result_reference_value.cpp', 'invalid_result_const_value.cpp',
        'invalid_result_volatile_value.cpp', 'invalid_result_error_value.cpp']) {
        const failure = spawnSync('g++', ['-std=c++20', '-I', include, '-fsyntax-only',
            join(vixSource, 'standard/tests', fixture)], { encoding: 'utf8', timeout: 30000 });
        assert.notEqual(failure.status, 0, `Forbidden type compiled: ${fixture}`);
        rejected++;
    }
    const compileFailures = [
        'vix::Result<int[2]> forbidden(vix::Error(vix::ErrorIdentity::define<"test.result">(1)));',
        'vix::Result<int> missing;',
        'vix::Result<int> a = 1; vix::Result<int> b = 2; a = b;',
        'vix::Result<void>::success().value();',
    ];
    for (const statement of compileFailures) {
        await writeFile(join(workspace, 'forbidden.cpp'),
            `#include <vix/Result.hpp>\nint main() { ${statement} }\n`);
        const failure = spawnSync('g++', ['-std=c++20', '-I', include, '-fsyntax-only',
            join(workspace, 'forbidden.cpp')], { encoding: 'utf8', timeout: 30000 });
        assert.notEqual(failure.status, 0, `Forbidden expression compiled: ${statement}`);
        rejected++;
    }
    await writeFile(join(workspace, 'more-faults.cpp'), `#include <vix/Result.hpp>
#include <cstdlib>
#include <exception>
#include <string_view>
#include <utility>
int main(int argc, char **argv)
{
    std::set_terminate([] { std::_Exit(42); });
    if (argc != 2) return 1;
    if (std::string_view(argv[1]) == "void-error")
    {
        auto success = vix::Result<void>::success();
        [[maybe_unused]] auto &error = success.error();
    }
    if (std::string_view(argv[1]) == "failed-take")
    {
        vix::Result<int> failure = vix::Error(vix::ErrorIdentity::define<"test.result">(1));
        [[maybe_unused]] int value = failure.take();
    }
    if (std::string_view(argv[1]) == "rvalue-consumed")
    {
        vix::Result<int> success = 1;
        [[maybe_unused]] int first = std::move(success).value();
        [[maybe_unused]] int second = success.value();
    }
    return 1;
}
`);
    const moreFaults = spawnSync('g++', ['-std=c++20', '-I', include,
        join(workspace, 'more-faults.cpp'), '-o', join(workspace, 'more-faults')],
    { encoding: 'utf8', timeout: 30000 });
    assert.equal(moreFaults.status, 0, moreFaults.stderr);
    for (const mode of ['void-error', 'failed-take', 'rvalue-consumed']) {
        const fault = spawnSync(join(workspace, 'more-faults'), [mode], { encoding: 'utf8', timeout: 10000 });
        assert.equal(fault.status, 42, `Contract fault ${mode}: ${fault.stderr}`);
        terminated++;
    }
    for (const file of await pages(source)) {
        const mirror = join(french, file.slice(source.length + 1));
        const en = examples(await readFile(file, 'utf8'));
        const fr = examples(await readFile(mirror, 'utf8'));
        assert.deepEqual(fr, en, `EN/FR example divergence: ${file}`);
        for (const example of en) {
            assert.match(example.code, /int main\(/, `Example is not complete: ${file}`);
            await writeFile(join(workspace, 'main.cpp'), `${example.code}\n`);
            const run = spawnSync('vix', ['main.cpp'], { cwd: workspace, encoding: 'utf8', timeout: 60000 });
            assert.equal(run.status, 0, `Example failed: ${file}\n${run.stderr}`);
            assert.equal(run.stdout.trimEnd(), example.output, `Transcript differs: ${file}`);
            const compile = spawnSync('g++', ['-std=c++20', '-Wall', '-Wextra', '-Werror', '-pthread',
                '-I', include, join(workspace, 'main.cpp'), '-o', join(workspace, 'gcc-example')],
            { encoding: 'utf8', timeout: 60000 });
            assert.equal(compile.status, 0, `GCC rejected: ${file}\n${compile.stderr}`);
            const gccRun = spawnSync(join(workspace, 'gcc-example'), [], { encoding: 'utf8', timeout: 10000 });
            assert.equal(gccRun.status, 0, `GCC example failed: ${file}\n${gccRun.stderr}`);
            assert.equal(gccRun.stdout.trimEnd(), example.output, `GCC transcript differs: ${file}`);
            checked++;
        }
    }
} finally {
    await rm(workspace, { recursive: true, force: true });
}
console.log(`Result examples: ${checked} complete programs with Vix and GCC; existing Result test passed; ${rejected} forbidden compile cases rejected; ${terminated} contract faults terminated as expected`);
