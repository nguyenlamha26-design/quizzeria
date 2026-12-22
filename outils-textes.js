// =====================================================================
//  Quizzeria — textes de l'onglet Outils, en trois langues.
// =====================================================================
(function () {
  'use strict';
  Object.assign(window.QZ.TEXTES.fr, {
    'nav.outils': 'Outils', 'outils.page': 'Outils', 'outils.chapo': 'De quoi préparer tes documents et illustrer tes travaux, sans rien installer.',
    'outils.prive': 'Tes fichiers sont traités dans ton navigateur : ils ne sont envoyés nulle part.',
    'outils.pdf': 'Assembler des PDF', 'outils.pdf.d': 'Réunis deux PDF ou plus en un seul, dans l’ordre que tu veux.', 'outils.pdf.chapo': 'Ajoute tes fichiers, mets-les dans l’ordre, puis choisis les pages à garder si tu ne veux pas tout.',
    'outils.word': 'Word en PDF', 'outils.word.d': 'Transforme un document Word (.docx) en PDF.', 'outils.word.chapo': 'Choisis un fichier .docx, puis la façon de le convertir.',
    'outils.graphique': 'Créer un graphique', 'outils.graphique.d': 'Colonnes, barres, courbe, secteurs ou nuage de points, à partir de tes données.', 'outils.graphique.chapo': 'Tape ou colle tes données : le graphique se dessine en même temps.',
    'outils.document': 'Document en graphique', 'outils.document.d': 'Trouve les chiffres d’un document et en fait des graphiques, avec une carte mentale du cours.', 'outils.document.chapo': 'Dépose un document : Quizzeria y cherche les tableaux, les pourcentages et les dates chiffrées, et dessine le plan du cours en carte mentale.',
    'outils.temps': 'Pomodoro et planning', 'outils.temps.d': 'Le minuteur et le planning de révisions, dans la page Conseils.',
    'outils.pret': 'Ton PDF est prêt', 'outils.telecharger': 'Télécharger le PDF', 'outils.apercu': 'Aperçu de la première page', 'outils.pages': 'Pages : {n}',
    'outils.e.protege': 'ce PDF est protégé par un mot de passe. Enregistre-en une copie sans protection.', 'outils.e.reseau': 'l’outil n’a pas pu être chargé. Vérifie ta connexion Internet et réessaie.',
    'pdf.depot': 'Dépose tes PDF ici ou clique pour les choisir', 'pdf.formats': 'Plusieurs fichiers à la fois. Les .docx sont convertis en PDF au passage.',
    'pdf.go': 'Assembler', 'pdf.pages': 'Pages à garder', 'pdf.pages.ex': 'toutes (ou 1-3, 5)', 'pdf.suffixe': 'assemble', 'pdf.e.deux': 'Ajoute au moins deux fichiers, ou choisis les pages à garder.', 'pdf.e.pages': '« {nom} » : écris les pages comme 1-3, 5 (de 1 à {n}).',
    'word.depot': 'Dépose un fichier Word ici ou clique pour le choisir', 'word.formats': 'Word (.docx)', 'word.e.format': 'Choisis un fichier Word (.docx).',
    'word.simple': 'Conversion directe', 'word.simple.d': 'Télécharge le PDF tout de suite. Le texte, les titres, les listes, les tableaux et les images sont repris ; les polices, les couleurs et les en-têtes sont simplifiés.', 'word.simple.go': 'Convertir en PDF',
    'word.exact': 'Mise en page d’origine', 'word.exact.d': 'Plus fidèle à Word. La fenêtre d’impression s’ouvre : choisis « Enregistrer au format PDF » comme imprimante.', 'word.exact.go': 'Ouvrir l’impression', 'word.images': 'Images non reprises, car leur format n’est pas lisible par le navigateur : {n}.',
    'graph.type': 'Type de graphique', 'graph.t.colonnes': 'Colonnes', 'graph.t.barres': 'Barres', 'graph.t.courbe': 'Courbe', 'graph.t.secteurs': 'Secteurs', 'graph.t.points': 'Points',
    'graph.t.colonnes.d': 'Pour comparer quelques catégories.', 'graph.t.barres.d': 'Pour comparer des catégories aux noms longs, ou nombreuses.', 'graph.t.courbe.d': 'Pour montrer une évolution dans le temps.', 'graph.t.secteurs.d': 'Pour montrer les parts d’un tout. Utilise la première colonne de valeurs ; au-delà de six parts, les plus petites sont regroupées.', 'graph.t.points.d': 'Pour chercher un lien entre deux mesures. La première colonne doit contenir des nombres ; trois séries au plus sont dessinées.',
    'graph.titre': 'Titre', 'graph.axeX': 'Nom des catégories (axe)', 'graph.axeY': 'Nom des valeurs et unité', 'graph.valeurs': 'Écrire les valeurs sur le graphique', 'graph.donnees': 'Données', 'graph.coller': 'Tu peux coller un tableau copié d’Excel, de Google Sheets ou de Word dans une case.',
    'graph.etiquette': 'Étiquette', 'graph.serie': 'Série {n}', 'graph.nomserie': 'Nom de la série {n}', 'graph.case': 'Ligne {l}, colonne {c}', 'graph.ligne': 'Ligne', 'graph.colonne': 'Série', 'graph.suppr.ligne': 'Supprimer la ligne {n}', 'graph.exemple': 'Exemple', 'graph.depuis': 'Partir d’un document',
    'graph.autres': 'Autres', 'graph.valeur': 'Valeur', 'graph.apercu': 'Graphique', 'graph.fichier': 'graphique', 'graph.limite': 'Seules les {n} premières lignes ont été gardées.', 'graph.ecraser': 'Remplacer les données du graphique en cours ?',
    'graph.e.vide': 'Écris au moins une étiquette et une valeur pour voir le graphique.', 'graph.e.points': 'Pour un nuage de points, il faut au moins deux lignes et des nombres dans la première colonne.', 'graph.e.negatif': 'Un graphique en secteurs ne peut pas montrer de valeurs négatives.', 'graph.e.image': 'L’image n’a pas pu être créée.',
    'graph.ex.titre': 'Temps de révision de la semaine', 'graph.ex.x': 'Jour', 'graph.ex.y': 'Minutes', 'graph.ex.l': 'Lundi|Mardi|Mercredi|Jeudi|Vendredi',
    'graph.mots': 'Mots les plus fréquents — {nom}', 'graph.mots.axe': 'Nombre de fois', 'graph.intro': 'Introduction', 'graph.document': 'Document',
    'docg.formats': 'PDF, Word (.docx), CSV ou texte (.txt, .md)', 'docg.coller': 'Colle un texte ou un tableau', 'docg.coller.ex': 'Forêt : 45 %\nAgriculture : 30 %\nVilles : 25 %', 'docg.go': 'Trouver des graphiques', 'docg.trouve': 'Ce que j’ai trouvé',
    'docg.verifier': 'Ouvre un graphique pour le modifier et le télécharger. Compare les valeurs avec ton document avant de l’utiliser.', 'docg.sanschiffres': 'Je n’ai pas repéré de chiffres à mettre en graphique dans ce document.',
    'docg.o.tableau': 'Tableau du document', 'docg.o.lignes': 'Liste chiffrée', 'docg.o.pourcentages': 'Pourcentages du texte', 'docg.o.annees': 'Évolution dans le texte', 'docg.o.mots': 'Vocabulaire',
    'docg.ouvrir': 'Modifier et télécharger', 'docg.carte': 'Carte mentale', 'docg.carte.d': 'Faite à partir des titres, des listes et des définitions du document.', 'docg.rien': 'Rien à dessiner', 'docg.rien.t': 'Essaie un document avec un tableau, des lignes « nom : nombre » ou des titres.', 'docg.e.vide': 'Colle d’abord un texte, ou dépose un fichier.',
    'docg.exemple': `# L'eau sur Terre

Répartition de l'eau douce :
- Glaciers : 69 %
- Eaux souterraines : 30 %
- Lacs et rivières : 1 %

# Population mondiale

En 1960, la Terre comptait 3 milliards d'habitants. En 1990, elle en comptait 5,3 milliards. En 2020, elle en comptait 7,8 milliards.

# Le cycle de l'eau
Évaporation : passage de l'eau liquide à l'état de vapeur.
Condensation : formation de gouttelettes dans les nuages.
Précipitations : retour de l'eau sous forme de pluie ou de neige.`,
  });

  Object.assign(window.QZ.TEXTES.en, {
    'nav.outils': 'Tools', 'outils.page': 'Tools', 'outils.chapo': 'Prepare your documents and illustrate your work, with nothing to install.',
    'outils.prive': 'Your files are processed in your browser: they are not sent anywhere.',
    'outils.pdf': 'Merge PDFs', 'outils.pdf.d': 'Join two or more PDFs into one, in the order you want.', 'outils.pdf.chapo': 'Add your files, put them in order, then pick the pages to keep if you don’t want them all.',
    'outils.word': 'Word to PDF', 'outils.word.d': 'Turn a Word document (.docx) into a PDF.', 'outils.word.chapo': 'Choose a .docx file, then how to convert it.',
    'outils.graphique': 'Make a graph', 'outils.graphique.d': 'Columns, bars, line, pie or scatter plot, from your own data.', 'outils.graphique.chapo': 'Type or paste your data: the graph is drawn as you go.',
    'outils.document': 'Document to graph', 'outils.document.d': 'Finds the figures in a document and turns them into graphs, with a mind map of the lesson.', 'outils.document.chapo': 'Drop a document: Quizzeria looks for tables, percentages and figures by year, and draws the outline of the lesson as a mind map.',
    'outils.temps': 'Pomodoro and planner', 'outils.temps.d': 'The timer and the revision planner, on the Study tips page.',
    'outils.pret': 'Your PDF is ready', 'outils.telecharger': 'Download the PDF', 'outils.apercu': 'Preview of the first page', 'outils.pages': 'Pages: {n}',
    'outils.e.protege': 'this PDF is password-protected. Save a copy without protection.', 'outils.e.reseau': 'the tool could not be loaded. Check your Internet connection and try again.',
    'pdf.depot': 'Drop your PDFs here or click to choose them', 'pdf.formats': 'Several files at once. Any .docx is converted to PDF on the way.',
    'pdf.go': 'Merge', 'pdf.pages': 'Pages to keep', 'pdf.pages.ex': 'all (or 1-3, 5)', 'pdf.suffixe': 'merged', 'pdf.e.deux': 'Add at least two files, or pick the pages to keep.', 'pdf.e.pages': '“{nom}”: write the pages like 1-3, 5 (from 1 to {n}).',
    'word.depot': 'Drop a Word file here or click to choose one', 'word.formats': 'Word (.docx)', 'word.e.format': 'Choose a Word file (.docx).',
    'word.simple': 'Direct conversion', 'word.simple.d': 'Download the PDF right away. Text, headings, lists, tables and images are kept; fonts, colours and page headers are simplified.', 'word.simple.go': 'Convert to PDF',
    'word.exact': 'Original layout', 'word.exact.d': 'Closer to Word. The print window opens: choose “Save as PDF” as the printer.', 'word.exact.go': 'Open print window', 'word.images': 'Images left out because the browser cannot read their format: {n}.',
    'graph.type': 'Graph type', 'graph.t.colonnes': 'Columns', 'graph.t.barres': 'Bars', 'graph.t.courbe': 'Line', 'graph.t.secteurs': 'Pie', 'graph.t.points': 'Scatter',
    'graph.t.colonnes.d': 'To compare a few categories.', 'graph.t.barres.d': 'To compare categories with long names, or many of them.', 'graph.t.courbe.d': 'To show change over time.', 'graph.t.secteurs.d': 'To show the parts of a whole. Uses the first column of values; beyond six parts, the smallest are grouped.', 'graph.t.points.d': 'To look for a link between two measurements. The first column must hold numbers; three series at most are drawn.',
    'graph.titre': 'Title', 'graph.axeX': 'Category name (axis)', 'graph.axeY': 'Value name and unit', 'graph.valeurs': 'Write the values on the graph', 'graph.donnees': 'Data', 'graph.coller': 'You can paste a table copied from Excel, Google Sheets or Word into a cell.',
    'graph.etiquette': 'Label', 'graph.serie': 'Series {n}', 'graph.nomserie': 'Name of series {n}', 'graph.case': 'Row {l}, column {c}', 'graph.ligne': 'Row', 'graph.colonne': 'Series', 'graph.suppr.ligne': 'Delete row {n}', 'graph.exemple': 'Example', 'graph.depuis': 'Start from a document',
    'graph.autres': 'Other', 'graph.valeur': 'Value', 'graph.apercu': 'Graph', 'graph.fichier': 'graph', 'graph.limite': 'Only the first {n} rows were kept.', 'graph.ecraser': 'Replace the data of the current graph?',
    'graph.e.vide': 'Enter at least one label and one value to see the graph.', 'graph.e.points': 'A scatter plot needs at least two rows, with numbers in the first column.', 'graph.e.negatif': 'A pie chart cannot show negative values.', 'graph.e.image': 'The image could not be created.',
    'graph.ex.titre': 'Study time this week', 'graph.ex.x': 'Day', 'graph.ex.y': 'Minutes', 'graph.ex.l': 'Monday|Tuesday|Wednesday|Thursday|Friday',
    'graph.mots': 'Most frequent words — {nom}', 'graph.mots.axe': 'Number of times', 'graph.intro': 'Introduction', 'graph.document': 'Document',
    'docg.formats': 'PDF, Word (.docx), CSV or text (.txt, .md)', 'docg.coller': 'Paste a text or a table', 'docg.coller.ex': 'Forest: 45%\nFarmland: 30%\nCities: 25%', 'docg.go': 'Find graphs', 'docg.trouve': 'What I found',
    'docg.verifier': 'Open a graph to edit and download it. Compare the values with your document before you use it.', 'docg.sanschiffres': 'I found no figures to graph in this document.',
    'docg.o.tableau': 'Table in the document', 'docg.o.lignes': 'List with figures', 'docg.o.pourcentages': 'Percentages in the text', 'docg.o.annees': 'Change over time in the text', 'docg.o.mots': 'Vocabulary',
    'docg.ouvrir': 'Edit and download', 'docg.carte': 'Mind map', 'docg.carte.d': 'Built from the headings, lists and definitions in the document.', 'docg.rien': 'Nothing to draw', 'docg.rien.t': 'Try a document with a table, “name: number” lines or headings.', 'docg.e.vide': 'Paste a text first, or drop a file.',
    'docg.exemple': `# Water on Earth

Where fresh water is found:
- Glaciers: 69%
- Groundwater: 30%
- Lakes and rivers: 1%

# World population

In 1960, the Earth had 3 billion people. In 1990, it had 5.3 billion. In 2020, it had 7.8 billion.

# The water cycle
Evaporation: change of liquid water into vapour.
Condensation: formation of droplets in clouds.
Precipitation: return of water as rain or snow.`,
  });

  Object.assign(window.QZ.TEXTES.vi, {
    'nav.outils': 'Công cụ', 'outils.page': 'Công cụ', 'outils.chapo': 'Chuẩn bị tài liệu và minh họa bài làm, không cần cài đặt gì.',
    'outils.prive': 'Tệp của bạn được xử lý ngay trong trình duyệt: không gửi đi đâu cả.',
    'outils.pdf': 'Ghép PDF', 'outils.pdf.d': 'Ghép hai hay nhiều tệp PDF thành một, theo thứ tự bạn muốn.', 'outils.pdf.chapo': 'Thêm tệp, sắp xếp thứ tự, rồi chọn những trang cần giữ nếu bạn không muốn lấy hết.',
    'outils.word': 'Word sang PDF', 'outils.word.d': 'Chuyển tài liệu Word (.docx) thành PDF.', 'outils.word.chapo': 'Chọn một tệp .docx, rồi chọn cách chuyển đổi.',
    'outils.graphique': 'Vẽ biểu đồ', 'outils.graphique.d': 'Biểu đồ cột, thanh ngang, đường, tròn hoặc phân tán từ dữ liệu của bạn.', 'outils.graphique.chapo': 'Nhập hoặc dán dữ liệu: biểu đồ được vẽ ngay lập tức.',
    'outils.document': 'Tài liệu thành biểu đồ', 'outils.document.d': 'Tìm các con số trong tài liệu và vẽ thành biểu đồ, kèm sơ đồ tư duy của bài học.', 'outils.document.chapo': 'Thả một tài liệu vào: Quizzeria tìm bảng, tỉ lệ phần trăm và số liệu theo năm, rồi vẽ dàn ý bài học thành sơ đồ tư duy.',
    'outils.temps': 'Pomodoro và lịch ôn', 'outils.temps.d': 'Đồng hồ và lịch ôn tập, ở trang Mẹo học tập.',
    'outils.pret': 'Tệp PDF đã sẵn sàng', 'outils.telecharger': 'Tải PDF về', 'outils.apercu': 'Xem trước trang đầu', 'outils.pages': 'Số trang: {n}',
    'outils.e.protege': 'tệp PDF này có mật khẩu. Hãy lưu một bản không có mật khẩu.', 'outils.e.reseau': 'không tải được công cụ. Hãy kiểm tra kết nối Internet rồi thử lại.',
    'pdf.depot': 'Thả các tệp PDF vào đây hoặc nhấp để chọn', 'pdf.formats': 'Chọn được nhiều tệp cùng lúc. Tệp .docx sẽ được chuyển thành PDF.',
    'pdf.go': 'Ghép', 'pdf.pages': 'Trang cần giữ', 'pdf.pages.ex': 'tất cả (hoặc 1-3, 5)', 'pdf.suffixe': 'da-ghep', 'pdf.e.deux': 'Hãy thêm ít nhất hai tệp, hoặc chọn các trang cần giữ.', 'pdf.e.pages': '“{nom}”: hãy viết số trang như 1-3, 5 (từ 1 đến {n}).',
    'word.depot': 'Thả tệp Word vào đây hoặc nhấp để chọn', 'word.formats': 'Word (.docx)', 'word.e.format': 'Hãy chọn một tệp Word (.docx).',
    'word.simple': 'Chuyển trực tiếp', 'word.simple.d': 'Tải PDF về ngay. Giữ lại chữ, tiêu đề, danh sách, bảng và hình ảnh; phông chữ, màu sắc và đầu trang được đơn giản hóa.', 'word.simple.go': 'Chuyển thành PDF',
    'word.exact': 'Giữ bố cục gốc', 'word.exact.d': 'Giống bản Word hơn. Cửa sổ in sẽ mở ra: hãy chọn “Lưu dưới dạng PDF” ở phần máy in.', 'word.exact.go': 'Mở cửa sổ in', 'word.images': 'Số hình bị bỏ qua vì trình duyệt không đọc được định dạng: {n}.',
    'graph.type': 'Loại biểu đồ', 'graph.t.colonnes': 'Cột', 'graph.t.barres': 'Thanh ngang', 'graph.t.courbe': 'Đường', 'graph.t.secteurs': 'Tròn', 'graph.t.points': 'Phân tán',
    'graph.t.colonnes.d': 'Để so sánh một vài nhóm.', 'graph.t.barres.d': 'Để so sánh các nhóm có tên dài hoặc có nhiều nhóm.', 'graph.t.courbe.d': 'Để cho thấy sự thay đổi theo thời gian.', 'graph.t.secteurs.d': 'Để cho thấy các phần của một tổng thể. Dùng cột giá trị đầu tiên; nếu có hơn sáu phần, các phần nhỏ nhất được gộp lại.', 'graph.t.points.d': 'Để tìm mối liên hệ giữa hai số đo. Cột đầu tiên phải là số; vẽ tối đa ba chuỗi.',
    'graph.titre': 'Tiêu đề', 'graph.axeX': 'Tên nhóm (trục)', 'graph.axeY': 'Tên giá trị và đơn vị', 'graph.valeurs': 'Ghi giá trị lên biểu đồ', 'graph.donnees': 'Dữ liệu', 'graph.coller': 'Bạn có thể dán vào một ô bảng đã sao chép từ Excel, Google Sheets hoặc Word.',
    'graph.etiquette': 'Nhãn', 'graph.serie': 'Chuỗi {n}', 'graph.nomserie': 'Tên chuỗi {n}', 'graph.case': 'Dòng {l}, cột {c}', 'graph.ligne': 'Dòng', 'graph.colonne': 'Chuỗi', 'graph.suppr.ligne': 'Xóa dòng {n}', 'graph.exemple': 'Ví dụ', 'graph.depuis': 'Bắt đầu từ tài liệu',
    'graph.autres': 'Khác', 'graph.valeur': 'Giá trị', 'graph.apercu': 'Biểu đồ', 'graph.fichier': 'bieu-do', 'graph.limite': 'Chỉ giữ lại {n} dòng đầu tiên.', 'graph.ecraser': 'Thay dữ liệu của biểu đồ hiện tại?',
    'graph.e.vide': 'Nhập ít nhất một nhãn và một giá trị để xem biểu đồ.', 'graph.e.points': 'Biểu đồ phân tán cần ít nhất hai dòng và cột đầu tiên phải là số.', 'graph.e.negatif': 'Biểu đồ tròn không thể hiện được giá trị âm.', 'graph.e.image': 'Không tạo được hình ảnh.',
    'graph.ex.titre': 'Thời gian ôn tập trong tuần', 'graph.ex.x': 'Ngày', 'graph.ex.y': 'Phút', 'graph.ex.l': 'Thứ hai|Thứ ba|Thứ tư|Thứ năm|Thứ sáu',
    'graph.mots': 'Các từ xuất hiện nhiều nhất — {nom}', 'graph.mots.axe': 'Số lần', 'graph.intro': 'Mở đầu', 'graph.document': 'Tài liệu',
    'docg.formats': 'PDF, Word (.docx), CSV hoặc văn bản (.txt, .md)', 'docg.coller': 'Dán văn bản hoặc bảng', 'docg.coller.ex': 'Rừng: 45%\nNông nghiệp: 30%\nThành phố: 25%', 'docg.go': 'Tìm biểu đồ', 'docg.trouve': 'Kết quả tìm được',
    'docg.verifier': 'Mở một biểu đồ để chỉnh sửa và tải về. Hãy so lại các giá trị với tài liệu trước khi dùng.', 'docg.sanschiffres': 'Không tìm thấy số liệu nào để vẽ biểu đồ trong tài liệu này.',
    'docg.o.tableau': 'Bảng trong tài liệu', 'docg.o.lignes': 'Danh sách có số liệu', 'docg.o.pourcentages': 'Phần trăm trong văn bản', 'docg.o.annees': 'Thay đổi theo năm trong văn bản', 'docg.o.mots': 'Từ vựng',
    'docg.ouvrir': 'Chỉnh sửa và tải về', 'docg.carte': 'Sơ đồ tư duy', 'docg.carte.d': 'Được tạo từ tiêu đề, danh sách và định nghĩa trong tài liệu.', 'docg.rien': 'Không có gì để vẽ', 'docg.rien.t': 'Hãy thử tài liệu có bảng, các dòng “tên: số” hoặc có tiêu đề.', 'docg.e.vide': 'Hãy dán văn bản hoặc thả một tệp trước.',
    'docg.exemple': `# Nước trên Trái Đất

Nước ngọt nằm ở đâu:
- Sông băng: 69%
- Nước ngầm: 30%
- Hồ và sông: 1%

# Dân số thế giới

Năm 1960, Trái Đất có 3 tỉ người. Năm 1990, con số này là 5,3 tỉ. Năm 2020, con số này là 7,8 tỉ.

# Vòng tuần hoàn của nước
Bay hơi: nước lỏng chuyển thành hơi nước.
Ngưng tụ: các giọt nước nhỏ hình thành trong mây.
Giáng thủy: nước trở lại mặt đất dưới dạng mưa hoặc tuyết.`,
  });
})();
