নতুন প্রশ্ন যোগ করা: assets/gre_questions.json -> "questions" list-এর শেষে (আগের item-এর পরে comma দিন)

{
  "id": "gre-101",                  // অন্য কোনো id-র সাথে মিলবে না
  "topic": "Geometry",              // topic note page-এর MCQ এই নাম দেখে আসে
  "difficulty": "easy",             // easy | medium | hard
  "type": "mc",                     // mc (একটি উত্তর) | multi (একাধিক) | qc
  "question": "What is 2 + 3?",
  "options": ["4", "5", "6"],       // qc হলে options না দিলেও চলবে
  "answer": [1],                    // 0 = A, 1 = B, 2 = C ...
  "solution": "2 + 3 = 5"
}
(উপরের // মন্তব্যগুলো JSON ফাইলে লিখবেন না।)

Topic নাম: Substitution, Quantitative Comparison, Equations, Data Interpretation,
Sequences, Counting, Functions, Arithmetic, Geometry, Coordinate Geometry, Probability

Figure (ঐচ্ছিক) - প্রশ্নে "figure" যোগ করুন:
{"type":"bar","title":"Sales","labels":["Q1","Q2"],"values":[10,20]}
{"type":"line","title":"Visitors","labels":["Jan","Feb"],"values":[10,20]}
{"type":"pie","title":"Budget","labels":["Rent","Food"],"values":[60,40]}
{"type":"table","title":"Data","head":["Name","Score"],"rows":[["A",5]]}
{"type":"image","src":"assets/img/q101.png","caption":"..."}
{"type":"svg","code":"<circle cx='200' cy='95' r='60' class='fo'/>","caption":"..."}

ফাইল সরাসরি double-click করে খুললে browser JSON পড়তে দেয় না; তখন page থেকে ফাইলটি বেছে দিন,
অথবা site ফোল্ডারে  python -m http.server  চালিয়ে http://localhost:8000 খুলুন।
