import assert from 'node:assert/strict';
import { readFile, readdir, mkdtemp, writeFile, rm } from 'node:fs/promises';
import { join, resolve, relative } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';

const site = resolve(import.meta.dirname, '..');
const source = resolve(site, '../../vix');
const include = join(source, 'standard/include');
const english = join(site, 'src/content/docs/standard/errors');
const french = join(site, 'src/translations/fr/docs/standard/errors');
const workspace = await mkdtemp(join(tmpdir(), 'vix-error-docs-'));

async function files(dir) {
    return (await Promise.all((await readdir(dir, { withFileTypes: true })).map(async (entry) => {
        const path = join(dir, entry.name);
        return entry.isDirectory() ? files(path) : entry.name.endsWith('.md') ? [path] : [];
    }))).flat();
}

function programs(markdown) {
    return [...markdown.matchAll(/```cpp\n([\s\S]*?)\n```\n\n\*\*Terminal\*\*\n\n```console\n\$ vix main\.cpp\n([\s\S]*?)\n```/g)]
        .map((match) => ({ code: match[1], output: match[2] }));
}

function run(command, args, options = {}) {
    const result = spawnSync(command, args, { encoding: 'utf8', timeout: 60000, ...options });
    assert.equal(result.error, undefined, `${command}: ${result.error}`);
    return result;
}

let programsChecked = 0;
let negativeChecked = 0;
try {
    for (const test of ['error_test.cpp', 'error_exceptions_disabled.cpp']) {
        const args = ['-std=c++20', '-Wall', '-Wextra', '-Werror', '-pthread', '-I', include];
        if (test.includes('disabled')) args.push('-fno-exceptions');
        const binary = join(workspace, test.replace('.cpp', ''));
        const build = run('g++', [...args, join(source, 'standard/tests', test), '-o', binary]);
        assert.equal(build.status, 0, build.stderr);
        assert.equal(run(binary, []).status, 0, test);
    }

    for (const file of (await files(english)).sort()) {
        const mirror = join(french, relative(english, file));
        const en = programs(await readFile(file, 'utf8'));
        const fr = programs(await readFile(mirror, 'utf8'));
        assert.deepEqual(fr, en, `EN/FR program divergence: ${file}`);
        for (const { code, output } of en) {
            assert.match(code, /int main\(/, `Incomplete program: ${file}`);
            await writeFile(join(workspace, 'main.cpp'), `${code}\n`);
            const gcc = run('g++', ['-std=c++20', '-Wall', '-Wextra', '-Werror', '-pthread', '-I', include,
                join(workspace, 'main.cpp'), '-o', join(workspace, 'gcc-example')]);
            assert.equal(gcc.status, 0, `${file}: ${gcc.stderr}`);
            const gccRun = run(join(workspace, 'gcc-example'), []);
            assert.equal(gccRun.status, 0, file);
            assert.equal(gccRun.stdout.trimEnd(), output, `GCC transcript: ${file}`);
            const clang = run('clang++', ['-std=c++20', '-Wall', '-Wextra', '-Werror', '-pthread', '-I', include,
                join(workspace, 'main.cpp'), '-o', join(workspace, 'clang-example')]);
            assert.equal(clang.status, 0, `${file}: ${clang.stderr}`);
            const clangRun = run(join(workspace, 'clang-example'), []);
            assert.equal(clangRun.status, 0, file);
            assert.equal(clangRun.stdout.trimEnd(), output, `Clang transcript: ${file}`);
            const vixRun = run('vix', ['main.cpp'], { cwd: workspace });
            assert.equal(vixRun.status, 0, `${file}: ${vixRun.stderr}`);
            assert.equal(vixRun.stdout.trimEnd(), output, `Vix transcript: ${file}`);
            programsChecked++;
        }
    }

    const forbidden = [
        'constexpr auto bad = vix::ErrorIdentity::define<"">(1);',
        'constexpr auto bad = vix::ErrorIdentity::define<"example">(0);',
        'constexpr auto bad = vix::ErrorIdentity::define<"example">(4294967296ULL);',
        'int code = 1; auto bad = vix::ErrorIdentity::define<"example">(code);',
        'vix::ErrorIdentity bad;',
        'vix::Error bad;',
    ];
    for (const statement of forbidden) {
        await writeFile(join(workspace, 'forbidden.cpp'), `#include <vix/Error.hpp>\nint main() { ${statement} }\n`);
        for (const compiler of ['g++', 'clang++']) {
            const result = run(compiler, ['-std=c++20', '-I', include, '-fsyntax-only', join(workspace, 'forbidden.cpp')]);
            assert.notEqual(result.status, 0, `Invalid expression compiled with ${compiler}: ${statement}`);
            negativeChecked++;
        }
    }
    await writeFile(join(workspace, 'edges.cpp'), `#include <vix/ErrorIdentity.hpp>
#include <cstdint>
#include <limits>
constexpr auto negative = vix::ErrorIdentity::define<"example">(-1);
constexpr auto maximum = vix::ErrorIdentity::define<"example">(UINT32_MAX);
constexpr auto nul = vix::ErrorIdentity::define<"ex\\0ample">(1);
static_assert(negative.code() == std::numeric_limits<std::uint32_t>::max());
static_assert(maximum.code() == std::numeric_limits<std::uint32_t>::max());
static_assert(nul.domain().size() == 8 && nul.domain()[2] == '\\0');
int main() { return 0; }
`);
    for (const compiler of ['g++', 'clang++']) {
        const binary = join(workspace, compiler + '-edges');
        const build = run(compiler, ['-std=c++20', '-Wall', '-Wextra', '-Werror', '-I', include,
            join(workspace, 'edges.cpp'), '-o', binary]);
        assert.equal(build.status, 0, `${compiler} edges: ${build.stderr}`);
        assert.equal(run(binary, []).status, 0);
    }
    await writeFile(join(workspace, 'allocation.cpp'), `#include <vix/Error.hpp>
#include <cstdlib>
#include <exception>
#include <new>
#include <string_view>
#include <utility>
bool fail_allocation = false;
void *operator new(std::size_t size)
{
    if (fail_allocation) throw std::bad_alloc();
    if (void *memory = std::malloc(size)) return memory;
    throw std::bad_alloc();
}
void operator delete(void *memory) noexcept { std::free(memory); }
void operator delete(void *memory, std::size_t) noexcept { std::free(memory); }
int main(int argc, char **argv)
{
    std::set_terminate([] { std::_Exit(42); });
    if (argc != 2) return 1;
    constexpr auto identity = vix::ErrorIdentity::define<"test.allocation">(1);
    vix::Error root(identity);
    const std::string_view mode(argv[1]);
    if (mode == "cause")
    {
        fail_allocation = true;
        [[maybe_unused]] vix::Error outer(identity, std::move(root));
    }
    else if (mode == "context")
    {
        vix::Error::Context context{"key", "value"};
        fail_allocation = true;
        [[maybe_unused]] auto outer = root.with_context(std::move(context));
    }
    return 1;
}
`);
    const allocationBinary = join(workspace, 'allocation');
    const allocationBuild = run('g++', ['-std=c++20', '-Wall', '-Wextra', '-Werror', '-I', include,
        join(workspace, 'allocation.cpp'), '-o', allocationBinary]);
    assert.equal(allocationBuild.status, 0, allocationBuild.stderr);
    for (const mode of ['cause', 'context']) {
        assert.equal(run(allocationBinary, [mode]).status, 42, `Controlled allocation failure: ${mode}`);
    }
} finally {
    await rm(workspace, { recursive: true, force: true });
}
console.log(`Error examples: ${programsChecked} complete programs executed with Vix 3.0.2, GCC 13 and Clang 17; 2 existing tests passed; ${negativeChecked} invalid compilations rejected; 2 allocation failures terminated`);
