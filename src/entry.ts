// Home Assistant loads nido.js with a ?v= cache buster. Chunks that import
// shared code from the entry would request it without the query and evaluate
// a second copy, so the entry only loads the panel and exports nothing.
void import("./panel");
