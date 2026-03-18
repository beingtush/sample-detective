/**
 * Pre-triggers all lazy Expo global getters installed by expo/src/winter/runtime.native
 * to avoid a Jest 30 "import outside test scope" error.
 *
 * Jest 30 introduced isInsideTestCode checks in jest-runtime._execModule.
 * When setupFiles install lazy getters (via installGlobal), those getters call
 * require() the first time they are accessed. If first access happens during
 * test file loading (not inside a test/hook), Jest 30 throws.
 * Touching each global here (during setupFiles, before isInsideTestCode matters)
 * forces each lazy require to resolve and cache the value eagerly.
 */
'use strict';

// Eagerly resolve all lazy getters installed by expo/src/winter/runtime.native
// eslint-disable-next-line no-unused-expressions
void globalThis.__ExpoImportMetaRegistry;
void globalThis.TextDecoder;
void globalThis.TextDecoderStream;
void globalThis.TextEncoderStream;
void globalThis.URL;
void globalThis.URLSearchParams;
void globalThis.structuredClone;
