import { describe, expect, it } from "vitest";
import { axe } from "jest-axe";

describe("partner application accessibility", () => {
  it("has labelled public form controls", async () => {
    document.body.innerHTML = `<main><h1>Become a referral partner</h1><form><label for="name">Full name</label><input id="name" required /><label for="mobile">Mobile number</label><input id="mobile" required /><label for="address">Address</label><textarea id="address"></textarea><label for="heard">How did you hear about us?</label><select id="heard"><option>Google ad</option></select><button>Submit application</button></form></main>`;
    expect((await axe(document.body)).violations).toHaveLength(0);
  });
});
