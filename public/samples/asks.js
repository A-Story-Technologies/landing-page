/* Ask A Story: what the code on the contents page and the last page opens.
   Every answer is A Story's own words about the person, never as them, and rests only on
   the memories named in `from` (ids in public/samples/books/<id>.js). Change a memory and
   its answers must still be true. One question per book has no answer (`a: null`), because
   A Story says so when a family has not recorded something. Checked by samples-check-data.mjs. */
const ASKS = {
  carolyn: [
    { q: "How did Carolyn meet Rick?", a: "At the bakery counter on River Avenue, in August 1980. He had fixed a flat tire out front, and he bought the last cinnamon roll, which was two days old. He came back every day for three weeks before he asked her anything.", from: ["m18"] },
    { q: "Why was the bakery called Ruth’s Table?", a: "Carolyn named it for her mother, because every recipe she had came from her mother’s kitchen. After her mother died, Carolyn found the recipe cards in a coffee can. She bakes from the next one every Saturday.", from: ["m6", "m7"] },
    { q: "Did the bakery ever struggle?", a: "Yes, in 1997. A supermarket opened its own bakery that January, and Carolyn’s fell eleven thousand dollars behind. Rick worked nights at the plant and ran her ovens until noon. An order for four hundred school rolls got them out.", from: ["m19"] },
    { q: "Where did Carolyn and Rick go on their honeymoon?", a: null }
  ],
  raymond: [
    { q: "How did Raymond meet Elena?", a: "At a credit union in Michigan, in November 1974. She was at the window, and she found a four-dollar mistake on his deposit slip. He went back every Friday for eleven weeks. On the twelfth, she gave him her mother’s phone number.", from: ["m3"] },
    { q: "What did Raymond learn from his father?", a: "To leave the engine cleaner than he found it. Raymond heard it all through his childhood, and says he understood it only when he had a shop floor of his own. When he was eleven, his father also gave him a caliper.", from: ["m1"] },
    { q: "Why did Raymond sell the company to its workers?", a: "In 2019 a private equity firm made an offer that would have moved half the work to Mexico. Hector asked who was going to tell the people who had stayed in 1991. In 2022 Raymond took about a fifth less and sold to the people who worked there.", from: ["m5", "m11"] },
    { q: "Who was Raymond’s best friend at school?", a: null }
  ],
  tom: [
    { q: "How did Tom meet Diane?", a: "At the St. Joseph’s church picnic, in July 1967. She was pouring lemonade, and he went back three times. He already had his letter from the Army. She asked him to write her the address when he had one.", from: ["m3"] },
    { q: "How many letters did Tom and Diane write?", a: "Diane wrote every week for a year, fifty-two letters in all. Tom wrote back forty-one times. He counted them later, from the shoebox where she kept them.", from: ["m6", "m8"] },
    { q: "What did Tom do after the war?", a: "He went to nursing school on the GI Bill, and then worked in the emergency room for thirty-six years, mostly nights. He retired in 2008.", from: ["m10"] },
    { q: "What did Tom want to be when he was a boy?", a: null }
  ]
};

/* The page the code opens: who this is, in A Story's words. Same rule: only what `from` holds. */
const ABOUT = {
  carolyn: { text: "Carolyn grew up four blocks from Lake Macatawa. She ran her own bakery, Ruth’s Table, for twenty-five years, and she has been married to Rick since 1982. Every Saturday she still bakes from her mother’s recipe cards.", from: ["m1", "m6", "m3", "m7"] },
  raymond: { text: "Raymond grew up in San Antonio, where his father fixed cars. He moved to Michigan in 1974, and in 1983 he started Ortiz Precision in a rented garage, with Elena keeping the books. In 2022 he sold it to the people who worked there.", from: ["m1", "m2", "m6", "m4", "m11"] },
  tom: { text: "Tom grew up in Saginaw and served as an Army medic in Vietnam in 1968. He married Diane, who had written to him every week, and he was an emergency room nurse for thirty-six years. In 2025 he began telling his granddaughter Hannah about the war.", from: ["m1", "m4", "m6", "m8", "m10", "m11"] }
};
