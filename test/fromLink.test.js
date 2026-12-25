const test = require("node:test");
const assert = require("node:assert/strict");
const { withFrom, backLinkFromSearch } = require("../src/lib/fromLink");

test("in-app links remember the page they came from", () => {
  assert.equal(
    withFrom("/category/food-beverage", "/topics/manufacturing", "Manufacturing"),
    "/category/food-beverage?from=%2Ftopics%2Fmanufacturing&fromName=Manufacturing"
  );
  assert.equal(
    backLinkFromSearch(
      "?from=%2Ftopics%2Fmanufacturing&fromName=Manufacturing",
      "/category/food-beverage"
    ).label,
    "← Back to Manufacturing"
  );
  assert.equal(
    backLinkFromSearch(
      "?from=%2Ftopics%2Fmanufacturing&fromName=Manufacturing",
      "/category/food-beverage"
    ).href,
    "/topics/manufacturing"
  );
  assert.equal(backLinkFromSearch("", "/episodes/mikeys-pies-mikey-deegan"), null);
  assert.equal(
    backLinkFromSearch("?from=https://evil.example&fromName=Manufacturing", "/topics/manufacturing"),
    null
  );
  assert.equal(
    backLinkFromSearch("?from=//evil.example/topics/manufacturing&fromName=Manufacturing", "/"),
    null
  );
  assert.equal(withFrom("https://evil.example", "/topics/manufacturing", "Manufacturing"), "https://evil.example");
  assert.equal(
    withFrom("/episodes/terra-kaffe-sahand-dilmaghani", "/start-here", "Start Here"),
    "/episodes/terra-kaffe-sahand-dilmaghani?from=%2Fstart-here&fromName=Start+Here"
  );
  assert.equal(
    withFrom(
      "/episodes/light-joe-hollier",
      "/start-here?topic=hardware",
      "Start Here"
    ),
    "/episodes/light-joe-hollier?from=%2Fstart-here%3Ftopic%3Dhardware&fromName=Start+Here"
  );
  assert.equal(
    backLinkFromSearch(
      "?from=%2Fstart-here%3Ftopic%3Dhardware&fromName=Start+Here",
      "/episodes/light-joe-hollier"
    ).href,
    "/start-here?topic=hardware"
  );
  assert.equal(
    withFrom("/episodes/light-joe-hollier", "/start-here?topic=quiz", "Start Here"),
    "/episodes/light-joe-hollier"
  );
});
