import { describe, expect, it } from "vitest";
import { decodeTime, encodeTime, monotonicFactory, ulid, ULIDError, ULIDFactory } from "../../";

const ULID_REXP = /^[0-7][0-9a-hjkmnp-tv-zA-HJKMNP-TV-Z]{25}$/;

describe("decodeTime", function () {
    it("extracts a timestamp from a ULID", () => {
        expect(decodeTime("01ARYZ6S41TSV4RRFFQ69G5FAV")).to.equal(1469918176385);
    });
});

describe("encodeTime", function () {
    it("encodes a timestamp", () => {
        expect(encodeTime(1469918176385)).to.equal("01ARYZ6S41");
    });
});

describe("monotonicFactory", () => {
    function stubbedPrng() {
        return 0.96;
    }

    it("creates a factory", () => {
        const factory = monotonicFactory();
        expect(factory).toBeTypeOf("function");
    });

    describe("returned factory", () => {
        it("generates a ULID", () => {
            const factory = monotonicFactory();
            const id = factory();
            expect(id).toMatch(ULID_REXP);
        });

        describe("during single point in time", function () {
            const SEED_TIME = 1469918176385;
            const stubbedUlid: ULIDFactory = monotonicFactory(stubbedPrng);

            it("first call", function () {
                expect(stubbedUlid(SEED_TIME)).to.equal("01ARYZ6S41YYYYYYYYYYYYYYYY");
            });

            it("second call", function () {
                expect(stubbedUlid(SEED_TIME)).to.equal("01ARYZ6S41YYYYYYYYYYYYYYYZ");
            });

            it("third call", function () {
                expect(stubbedUlid(SEED_TIME)).to.equal("01ARYZ6S41YYYYYYYYYYYYYYZ0");
            });

            it("fourth call", function () {
                expect(stubbedUlid(SEED_TIME)).to.equal("01ARYZ6S41YYYYYYYYYYYYYYZ1");
            });
        });

        describe("with specific seedTime", function () {
            const stubbedUlid: ULIDFactory = monotonicFactory(stubbedPrng);

            it("first call", function () {
                expect(stubbedUlid(1469918176385)).to.equal("01ARYZ6S41YYYYYYYYYYYYYYYY");
            });

            it("second call with the same", function () {
                expect(stubbedUlid(1469918176385)).to.equal("01ARYZ6S41YYYYYYYYYYYYYYYZ");
            });

            it("third call with less than", function () {
                expect(stubbedUlid(100000000)).to.equal("01ARYZ6S41YYYYYYYYYYYYYYZ0");
            });

            it("fourth call with even more less than", function () {
                expect(stubbedUlid(10000)).to.equal("01ARYZ6S41YYYYYYYYYYYYYYZ1");
            });

            it("fifth call with 1 greater than", function () {
                expect(stubbedUlid(1469918176386)).to.equal("01ARYZ6S42YYYYYYYYYYYYYYYY");
            });
        });
    });
});

describe("monotonicFactory invalid seed times", () => {
    it("throws ULIDError for a negative first seed and stays usable", () => {
        const factory = monotonicFactory(() => 0.5);
        expect(() => factory(-5)).to.throw(ULIDError);
        expect(factory(1000)).to.equal("00000000Z8GGGGGGGGGGGGGGGG");
    });

    it("does not poison the factory after a too-large seed", () => {
        const factory = monotonicFactory(() => 0.5);
        expect(factory(1000)).to.equal("00000000Z8GGGGGGGGGGGGGGGG");
        expect(() => factory(281474976710656)).to.throw(ULIDError);
        expect(factory(2000)).to.equal("00000001YGGGGGGGGGGGGGGGGG");
    });

    it("does not poison the factory after a fractional seed", () => {
        const factory = monotonicFactory(() => 0.5);
        expect(factory(1000)).to.equal("00000000Z8GGGGGGGGGGGGGGGG");
        expect(() => factory(2000.5)).to.throw(ULIDError);
        expect(factory(2000)).to.equal("00000001YGGGGGGGGGGGGGGGGG");
    });
});

describe("ulid", () => {
    it("generates a ULID", () => {
        const id = ulid();
        expect(id).toMatch(ULID_REXP);
    });
});
