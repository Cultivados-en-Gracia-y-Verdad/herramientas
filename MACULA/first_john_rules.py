"""Proposed comparisons only. Every position is native verse-local and pinned to its written form."""
# Unit, scope, native position and surface, reason. Unmatched units are enumerated separately.
LINKS = {
    "33:16": ("boundary",2,"ὑμῖν","The address to children begins in native 2:14."),
    "33:17": ("boundary",1,"ἔγραψα","The verb crosses the verse boundary. Compare the lemma only and preserve LPF present tense."),
    "33:18": ("boundary",3,"παιδία","The address to children begins in native 2:14."),
    "33:19": ("boundary",4,"ὅτι","The connector belongs to the children clause in native 2:14."),
    "33:20": ("boundary",5,"ἐγνώκατε","The children clause continues in native 2:14."),
    "33:21": ("boundary",6,"τὸν","Compare only the article before Father in native 2:14."),
    "33:22": ("boundary",7,"πατέρα","The first clause of native 2:14 ends with Father."),
    "34:0": ("lexical",9,"ὑμῖν","Use the pronoun before fathers, after the children clause."),
    "34:1": ("form",8,"ἔγραψα","Use the verb addressing fathers, after the children clause."),
    "39:25": ("form",26,"ἀλλὰ","Full and elided forms of the same adversative."),
    "46:0": ("shared",3,"ἐξῆλθαν","The single verb has alternate endings. Both Spanish occurrences share one TR token."),
    "46:17": ("shared",3,"ἐξῆλθαν","LPF repeats the verb. This is the same occurrence as 46:0, never a second native verb."),
    "60:39": ("lemma",40,"μένετε","Same verb, different form. Preserve LPF future."),
    "64:9": ("lemma",10,"σχῶμεν","Compare the lemma only. The verbal forms differ."),
    "94:17": ("lemma",22,"θεῖναι","Compare the verb for laying down life without transferring aspect."),
    "98:7": ("form",8,"ἀλλὰ","Full and elided adversative conjunction."),
    "99:3": ("lemma",3,"γνωσόμεθα","Preserve LPF present alongside native future."),
    "99:15": ("lemma",14,"καρδίαν","Compare heart at lemma level only. LPF plural and native singular differ."),
    "102:2": ("lexical",6,"ἀπ","Contextual source expression. The prepositions differ."),
    "126:8": ("lemma",9,"ἠγαπήκαμεν","Compare the verb for loving. The forms differ."),
    "133:0": ("lexical",2,"ἐὰν","Conditional particle only. Preserve the existing relative pronoun link."),
    "148:14": ("lexical",18,"ποιῶμεν","Compare doing the commandments in context. The Greek verbs differ."),
    "159:19": ("lexical",20,"ὅτι","Compare the connector only. The clauses have different constructions."),
    "161:10": ("form",12,"αὑτῷ","Compare contracted and full reflexive forms."),
    "170:6": ("lexical",8,"ἐὰν","Compare the conditional particle only and preserve the existing link."),
    "170:15": ("lexical",17,"ἀπ","Contextual source expression. The prepositions differ."),
    "184:1": ("lexical",3,"ἑαυτὰ","Reflexive component only. The existing verb link remains. Gender differs."),
}
GAPS = {}
def gap(ids, reason):
    for uid in ids.split():
        if uid in GAPS or uid in LINKS:
            raise ValueError(uid)
        GAPS[uid] = reason

gap("5:1","The native subject we cannot supply the indirect object les.")
gap("5:7","Preserve second person. The native possessive is first person.")
gap("9:21 9:22","No native title Christ occurs between Jesus and the reference to the Son.")
gap("23:9","The separate adverb is absent in the native ending.")
gap("24:0","Beloved and brothers are distinct readings.")
gap("24:21 24:22","The earlier phrase from the beginning is already linked. There is no second occurrence.")
gap("43:8","No separate article precedes antichrist in the native phrase.")
gap("49:8","Native all persons differs from LPF all things.")
gap("55:0","No matching inferential connective at this position.")
gap("60:22","The native possessive does not establish the emphatic misma.")
gap("64:7","Keep LPF cuando distinct from the native conditional reading.")
gap("68:10","No second adversative at this point in the native sentence.")
gap("72:7","Retain the published component. The separate possessive is absent.")
gap("88:2 98:0","The corresponding possessive is absent from the vocative.")
gap("89:17 89:18","The final object is absent. Do not reuse the earlier brothers.")
gap("94:5 94:6","The native phrase lacks the explicit genitive of God.")
gap("99:0","The native verse lacks the opening conjunction.")
gap("99:13","Spanish personal a shares the TR noun with corazones. No separate native preposition.")
gap("99:14","Keep the possessive link. Do not map the singular native article as a possessive.")
gap("101:2","Keep existing coverage. No possessive directly follows the native noun.")
gap("112:6 112:8 112:9 112:10 112:11 112:12","The native confession ends with Jesus. Preserve existing links without supplying the additional clause.")
gap("141:1","The native verb has no corresponding explicit object pronoun.")
gap("142:21","The interrogative and the native negation are distinct readings.")
gap("154:9","No separate native article intervenes between Jesus and Christ.")
gap(" ".join(f"157:{i}" for i in range(5,21)),"LPF retains the heavenly witnesses. Native 5:7 ends after the opening witness formula.")
gap(" ".join(f"158:{i}" for i in range(8)),"Native 5:8 begins with the Spirit. Do not borrow the preceding formula or later words.")
gap("167:6 167:7 167:8 167:9 167:10 167:11","The only native occurrence of the phrase already has published links to the later LPF occurrence.")
gap("167:18 167:19 167:20","The additional purpose clause is absent. Preserve the existing participle links.")
gap("176:14 176:16","LPF uses a reflexive. Do not equate it with the native personal pronoun.")
gap("180:33","No separate article precedes life in the closing phrase.")
gap("184:5","LPF retains the final Amén beyond the native ending.")
