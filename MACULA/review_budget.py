"""Per-book estimates for the live workflow. Keep the published verifier source pinned."""
from importlib.util import module_from_spec, spec_from_file_location

import book_verification as verifier


def limit(book):
    """Micro-USD for all batches combined, including cached batches."""
    return 150_000 if book == "1juan" else verifier.LIMIT


def evaluate(data, *, live=False, cache=None):
    budget = limit(data["book"])
    if not live or budget == verifier.LIMIT:
        return verifier.evaluate(data, live=live, **({} if cache is None else {"cache": cache}))

    # Historical verification manifests hash book_verification.py itself.
    # Load an isolated instance so concurrent books retain their own limit.
    spec = spec_from_file_location("_budgeted_verifier", verifier.__file__)
    scoped = module_from_spec(spec)
    spec.loader.exec_module(scoped)
    scoped.LIMIT = budget
    scoped.submit = verifier.submit
    scoped.api_key = verifier.api_key
    try:
        return scoped.evaluate(data, live=True, cache=verifier.CACHE if cache is None else cache)
    except ValueError as exc:
        if str(exc).startswith("Book estimate exceeds"):
            raise ValueError(f"Book estimate exceeds the USD {budget/1e6:.2f} limit. No request sent.") from exc
        raise
