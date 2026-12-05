
import java.nio.file.Path;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

import org.apache.lucene.store.FSDirectory;
import org.apache.lucene.index.DirectoryReader;
import org.apache.lucene.index.Term;
import org.apache.lucene.search.IndexSearcher;
import org.apache.lucene.search.TermQuery;
import org.apache.lucene.search.TopDocs;
import org.apache.lucene.search.ScoreDoc;
import org.apache.lucene.document.Document;

public class GenericSearchEngine implements AutoCloseable {

    private final DirectoryReader reader;
    private final IndexSearcher searcher;

    public GenericSearchEngine(String indexPath) throws IOException {

        FSDirectory directory = FSDirectory.open(Path.of(indexPath));

        reader = DirectoryReader.open(directory);

        searcher = new IndexSearcher(reader);
    }

    public List<String> searchBySctid(String sctid, int limit)
            throws IOException {

        List<String> results = new ArrayList<>();

        if (sctid == null || sctid.trim().isEmpty()) {
            return results;
        }

        TermQuery query = new TermQuery(
            new Term("genericSctid", sctid.trim())
        );

        TopDocs matches = searcher.search(query, limit);

        for (ScoreDoc hit : matches.scoreDocs) {

            Document doc = searcher.storedFields().document(hit.doc);

            String genericId = doc.get("genericSctid");
            String doseForm = doc.get("doseForm");
            String route = doc.get("routeOfAdministration");
            String composition = doc.get("composition");
            String source = doc.get("source");
            String lastUpdated = doc.get("lastUpdatedOn");
            String active = doc.get("active");

            results.add(
                "Generic SCTID: " + genericId +
                "\nDosage Form: " + doseForm +
                "\nRoute: " + route +
                "\nComposition: " + composition +
                "\nSource: " + source +
                "\nLast Updated: " + lastUpdated +
                "\nActive in source: " + active +
                "\n------------------------------"
            );
        }

        return results;
    }

    @Override
    public void close() throws IOException {
        reader.close();
    }

    public static void main(String[] args) {

        if (args.length < 2) {

            System.out.println(
                "Usage: java GenericSearchEngine <indexPath> <SCTID>"
            );

            return;
        }

        try (
            GenericSearchEngine engine =
                new GenericSearchEngine(args[0])
        ) {

            List<String> results =
                engine.searchBySctid(args[1], 10);

            System.out.println(
                "Generic records found: " + results.size()
            );

            for (String result : results) {
                System.out.println("\n" + result);
            }

        } catch (Exception error) {

            System.out.println(
                "Search error: " + error.getMessage()
            );

            error.printStackTrace();
        }
    }
}
