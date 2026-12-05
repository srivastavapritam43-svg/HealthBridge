
import java.nio.file.Path;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

import org.apache.lucene.store.FSDirectory;
import org.apache.lucene.index.DirectoryReader;
import org.apache.lucene.index.Term;
import org.apache.lucene.search.IndexSearcher;
import org.apache.lucene.search.TermQuery;
import org.apache.lucene.search.PrefixQuery;
import org.apache.lucene.search.BooleanQuery;
import org.apache.lucene.search.BooleanClause;
import org.apache.lucene.search.TopDocs;
import org.apache.lucene.search.ScoreDoc;
import org.apache.lucene.document.Document;

public class MedicineSearchEngine implements AutoCloseable {

    private final DirectoryReader medicineReader;
    private final DirectoryReader genericReader;

    private final IndexSearcher medicineSearcher;
    private final IndexSearcher genericSearcher;

    public MedicineSearchEngine(
            String medicinePath,
            String genericPath
    ) throws IOException {

        medicineReader = DirectoryReader.open(
            FSDirectory.open(Path.of(medicinePath))
        );

        genericReader = DirectoryReader.open(
            FSDirectory.open(Path.of(genericPath))
        );

        medicineSearcher = new IndexSearcher(medicineReader);
        genericSearcher = new IndexSearcher(genericReader);
    }

    public List<String> search(String searchText, int limit)
            throws IOException {

        List<String> results = new ArrayList<>();

        if (searchText == null || searchText.trim().isEmpty()) {
            return results;
        }

        String queryText = searchText.trim().toLowerCase();

        BooleanQuery query = new BooleanQuery.Builder()
            .add(
                new PrefixQuery(
                    new Term("medicineName", queryText)
                ),
                BooleanClause.Occur.SHOULD
            )
            .add(
                new TermQuery(
                    new Term("medicineName", queryText)
                ),
                BooleanClause.Occur.SHOULD
            )
            .setMinimumNumberShouldMatch(1)
            .build();

        TopDocs matches = medicineSearcher.search(query, limit);

        for (ScoreDoc hit : matches.scoreDocs) {

            Document doc =
                medicineSearcher.storedFields().document(hit.doc);

            String name = doc.get("medicineName");
            String sctid = doc.get("medicineSctid");
            String brand = doc.get("brand.brandName");
            String manufacturer =
                doc.get("manufacturer.manufacturerName");

            String genericId = doc.get("generic.sctid");

            results.add(
                buildMedicineDetails(
                    name,
                    sctid,
                    brand,
                    manufacturer,
                    genericId
                )
            );
        }

        return results;
    }

    private String buildMedicineDetails(
            String name,
            String sctid,
            String brand,
            String manufacturer,
            String genericId
    ) throws IOException {

        StringBuilder details = new StringBuilder();

        details.append("\n========== MEDICINE DETAILS ==========\n");
        details.append("Medicine: ").append(name).append("\n");
        details.append("Brand: ").append(brand).append("\n");
        details.append("Manufacturer: ").append(manufacturer).append("\n");
        details.append("Medicine SCTID: ").append(sctid).append("\n");
        details.append("Generic SCTID: ").append(genericId).append("\n");

        if (genericId != null && !genericId.isBlank()) {

            TermQuery genericQuery = new TermQuery(
                new Term("genericSctid", genericId)
            );

            TopDocs genericMatches =
                genericSearcher.search(genericQuery, 1);

            if (genericMatches.scoreDocs.length > 0) {

                Document genericDoc =
                    genericSearcher.storedFields().document(
                        genericMatches.scoreDocs[0].doc
                    );

                details.append("\n---------- GENERIC DETAILS ----------\n");

                details.append("Dosage Form: ")
                    .append(genericDoc.get("doseForm")).append("\n");

                details.append("Route: ")
                    .append(genericDoc.get("routeOfAdministration"))
                    .append("\n");

                details.append("Composition: ")
                    .append(genericDoc.get("composition")).append("\n");

                details.append("Source: ")
                    .append(genericDoc.get("source")).append("\n");

                details.append("Last Updated: ")
                    .append(genericDoc.get("lastUpdatedOn")).append("\n");

                details.append("Active in Source: ")
                    .append(genericDoc.get("active")).append("\n");

            } else {

                details.append("\nGeneric details not found.\n");
            }

        } else {

            details.append("\nGeneric SCTID unavailable.\n");
        }

        details.append("=====================================\n");

        return details.toString();
    }

    @Override
    public void close() throws IOException {

        try {
            medicineReader.close();
        } finally {
            genericReader.close();
        }
    }

    public static void main(String[] args) {

        if (args.length < 3) {

            System.out.println(
                "Usage: java MedicineSearchEngine "
                + "<medicineIndexPath> <genericIndexPath> <medicineName>"
            );

            return;
        }

        try (
            MedicineSearchEngine engine =
                new MedicineSearchEngine(args[0], args[1])
        ) {

            List<String> results = engine.search(args[2], 20);

            System.out.println(
                "Total medicine results: " + results.size()
            );

            for (String result : results) {
                System.out.println(result);
            }

        } catch (Exception error) {

            System.out.println("Search error: " + error.getMessage());

            error.printStackTrace();
        }
    }
}
