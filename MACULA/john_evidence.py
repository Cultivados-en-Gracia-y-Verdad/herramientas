"""LPF unit, surface, type, TR quotation, native context, target word, evidence limit."""
BOOKS = {
    "3juan": ("3 Juan", 64, "25-3john", "85-3Jn", 14, 15),
    "2juan": ("2 Juan", 63, "24-2john", "84-2Jn", 13, 13),
}
RULES = {
"3juan": [
("4:9","para","difference","καὶ εἰς τοὺς ξένους","καὶ τοῦτο ξένους",None,"The second preposition is absent. Preserve the earlier para."),
("4:10","los","difference","καὶ εἰς τοὺς ξένους","καὶ τοῦτο ξένους",None,"The native demonstrative cannot supply the second article."),
("6:3","Su","difference","ὀνόματος αὐτοῦ","ὀνόματος ἐξῆλθον",None,"Keep the existing article. There is no separate possessive after nombre."),
("6:8","gentiles","lexical","τῶν ἐθνῶν","τῶν ἐθνικῶν",10,"The Spanish gloss and context agree. The Greek words differ."),
("7:3","acoger","lexical","ὀφείλομεν ἀπολαμβάνειν τοὺς","ὀφείλομεν ὑπολαμβάνειν τοὺς",4,"MACULA glosses the verb as to receive. The spine gloss responder differs. Contextual comparison only."),
("10:13","pero","difference","δὲ κακοποιῶν","ἐστιν ὁ κακοποιῶν",None,"No corresponding connector precedes the second participle."),
("11:5","de","form","καὶ ὑπ’ αὐτῆς","καὶ ὑπὸ αὐτῆς",6,"Elided and full preposition before the same pronoun."),
("11:14","saben","lemma","καὶ οἴδατε ὅτι","καὶ οἶδας ὅτι",15,"Compare the verb only. The native form is singular."),
("13:2","verte","lexical","εὐθέως ἰδεῖν σε","εὐθέως σε ἰδεῖν",4,"The pronoun precedes the verb in SBLGNT. Keep the existing verb link."),
],
"2juan": [
("2:2","ustedes","difference","μεθ’ ὑμῶν","μεθ ἡμῶν",None,"The first-person native pronoun cannot supply LPF second person."),
("2:10","del Señor","difference","παρὰ Κυρίου Ἰησοῦ","παρὰ Ἰησοῦ",None,"Preserve the preposition. The native phrase lacks the title."),
("6:3","entraron","difference","πλάνοι εἰσῆλθόν","πλάνοι ἐξῆλθον",None,"The verbs express different directions."),
("7:3","perdamos","lemma","μὴ ἀπολέσωμεν","μὴ ἀπολέσητε",5,"Same lemma. Native second person differs from LPF first person."),
("7:7","recibamos","lemma","πλήρη ἀπολάβωμεν","πλήρη ἀπολάβητε",11,"Same lemma. Preserve LPF first person."),
("8:2","transgrede","difference","πᾶς παραβαίνων","πᾶς ὁ προάγων",None,"Different participles. Context alone cannot establish a direct link."),
("8:19","del","difference","διδαχῇ τοῦ Χριστοῦ, οὗτος","διδαχῇ οὗτος",None,"No second article for Cristo in this phrase."),
("8:20","Cristo","difference","διδαχῇ τοῦ Χριστοῦ, οὗτος","διδαχῇ οὗτος",None,"Do not reuse the earlier Cristo for the second occurrence."),
("11:4","quise","form","οὐκ ἠβουλήθην διὰ","οὐκ ἐβουλήθην διὰ",6,"Compare alternate verb forms in the same context."),
("11:12","ir","lexical","ἐλπίζω ἐλθεῖν πρὸς","ἐλπίζω γενέσθαι πρὸς",13,"Compare the contextual visit expression only. The Greek verbs differ."),
("11:21","nuestra","difference","χαρὰ ἡμῶν","χαρὰ ὑμῶν",None,"Keep the article. Native second person differs from LPF first person."),
("12:9","Amén","difference","Ἐκλεκτῆς. ἀμήν","τῆς ἐκλεκτῆς",None,"LPF retains the closing Amén after the native ending."),
]}

# Explicit Spanish order. The two occurrences of amigos have different Greek forms.
for i, (surface, pos, tr, native) in enumerate([
    ("Paz",1,"εἰρήνῃ σοί","Εἰρήνη σοι"),
    ("a ti",2,"εἰρήνῃ σοί","Εἰρήνη σοι"),
    ("Los",5,"οἵ φίλοι","οἱ φίλοι"),
    ("amigos",6,"οἵ φίλοι","οἱ φίλοι"),
    ("te",4,"ἀσπάζονταί σε","ἀσπάζονταί σε"),
    ("saludan",3,"ἀσπάζονταί σε","ἀσπάζονταί σε"),
    ("Saluda",7,"ἀσπάζου τούς","ἀσπάζου τοὺς"),
    ("a los",8,"τούς φίλους","τοὺς φίλους"),
    ("amigos",9,"τούς φίλους","τοὺς φίλους"),
    ("por",10,"κατ’ ὄνομα","κατ ὄνομα"),
    ("nombre",11,"κατ’ ὄνομα","κατ ὄνομα"),
], 9):
    RULES["3juan"].append((f"13:{i}",surface,"boundary",tr,native,pos,
        "LPF and the TR verse file end at 1:14. Native greetings begin 1:15. Preserve both references."))
