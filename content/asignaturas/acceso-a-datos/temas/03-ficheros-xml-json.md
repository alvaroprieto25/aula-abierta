---
title: Ficheros XML y JSON
description: Estructuras de datos jerárquicas, validación y bibliotecas de procesamiento.
duracion: 6 h
tags: [xml, json, marshalling]
---

## Objetivos

- Escribir documentos XML bien formados y validarlos con DTD y XML Schema.
- Seleccionar información con XPath y transformarla con XSLT.
- Comprender el modelo de datos de JSON y validarlo con JSON Schema.
- Leer y generar XML desde Java con DOM, SAX, StAX y JAXB.
- Leer y generar JSON desde Java con Jackson.
- Elegir formato y técnica según el tamaño del documento y el uso previsto.

:::nota{title="Relación con el currículo"}
Amplía la gestión de ficheros: recuperación, almacenamiento y **conversión entre formatos**.
Los conceptos de XML, XPath y XSD se reutilizan en el tema 7.
:::

## Datos jerárquicos

XML y JSON son formatos de **texto**, independientes del lenguaje, para representar datos con
estructura de árbol. **Serializar** (o *marshalling*) es convertir objetos en ese texto;
**deserializar** (*unmarshalling*), el proceso inverso.

```mermaid
flowchart LR
  O["Objetos Java"] -- "serializar / marshalling" --> T["XML o JSON"]
  T -- "deserializar / unmarshalling" --> O
```

## XML

### Sintaxis

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!-- Catálogo de alumnos -->
<alumnos curso="2DAM">
  <alumno id="a1">
    <nombre>Ana Ruiz</nombre>
    <email>ana@example.com</email>
    <nota>8.5</nota>
  </alumno>
  <alumno id="a2" repetidor="true">
    <nombre>Luis Pérez</nombre>
    <email>luis@example.com</email>
    <nota>6.0</nota>
  </alumno>
</alumnos>
```

| Componente | Ejemplo |
| --- | --- |
| Declaración | `<?xml version="1.0" encoding="UTF-8"?>` |
| Elemento raíz (uno solo) | `<alumnos>` |
| Elemento | `<nombre>Ana Ruiz</nombre>` |
| Atributo | `id="a1"` |
| Elemento vacío | `<baja/>` |
| Comentario | `<!-- texto -->` |
| Sección CDATA | `<![CDATA[ if (a < b) ]]>` |

Caracteres reservados y sus entidades: `&lt;` (`<`), `&gt;` (`>`), `&amp;` (`&`),
`&quot;` (`"`), `&apos;` (`'`).

**¿Elemento o atributo?** Usa elementos para los datos (pueden repetirse y anidarse) y
atributos para metadatos cortos como identificadores, unidades o idioma.

### Bien formado frente a válido

- **Bien formado**: cumple la sintaxis (una raíz, etiquetas cerradas y bien anidadas,
  atributos entre comillas, sensible a mayúsculas).
- **Válido**: además cumple una gramática (DTD o XSD).

Todo documento válido está bien formado; lo contrario no es cierto.

### Espacios de nombres

Evitan colisiones cuando se mezclan vocabularios. Se identifican con una URI, que no tiene por
qué existir como página web.

```xml
<centro xmlns="urn:ejemplo:academia" xmlns:b="urn:ejemplo:biblioteca">
  <titulo>IES Ejemplo</titulo>
  <b:titulo>Don Quijote</b:titulo>
</centro>
```

## Validación

### DTD

```xml
<!ELEMENT alumnos (alumno*)>
<!ATTLIST alumnos curso CDATA #REQUIRED>
<!ELEMENT alumno (nombre, email, nota)>
<!ATTLIST alumno
          id        ID           #REQUIRED
          repetidor (true|false) "false">
<!ELEMENT nombre (#PCDATA)>
<!ELEMENT email  (#PCDATA)>
<!ELEMENT nota   (#PCDATA)>
```

Indicadores de cardinalidad: `?` (0 o 1), `*` (0 o más), `+` (1 o más), sin símbolo (exactamente
1). `|` expresa alternativa y `,` secuencia.

```bash
xmllint --noout --dtdvalid alumnos.dtd alumnos.xml
```

### XML Schema (XSD)

XSD está escrito en XML y, a diferencia de DTD, tiene **tipos de datos**, espacios de nombres y
restricciones.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema">

  <xs:simpleType name="tipoNota">
    <xs:restriction base="xs:decimal">
      <xs:minInclusive value="0"/>
      <xs:maxInclusive value="10"/>
    </xs:restriction>
  </xs:simpleType>

  <xs:simpleType name="tipoEmail">
    <xs:restriction base="xs:string">
      <xs:pattern value="[^@\s]+@[^@\s]+\.[^@\s]+"/>
    </xs:restriction>
  </xs:simpleType>

  <xs:element name="alumnos">
    <xs:complexType>
      <xs:sequence>
        <xs:element name="alumno" minOccurs="0" maxOccurs="unbounded">
          <xs:complexType>
            <xs:sequence>
              <xs:element name="nombre" type="xs:string"/>
              <xs:element name="email" type="tipoEmail"/>
              <xs:element name="nota" type="tipoNota"/>
            </xs:sequence>
            <xs:attribute name="id" type="xs:ID" use="required"/>
            <xs:attribute name="repetidor" type="xs:boolean" default="false"/>
          </xs:complexType>
        </xs:element>
      </xs:sequence>
      <xs:attribute name="curso" type="xs:string" use="required"/>
    </xs:complexType>
  </xs:element>
</xs:schema>
```

```bash
xmllint --noout --schema alumnos.xsd alumnos.xml
```

| Característica | DTD | XSD |
| --- | --- | --- |
| Sintaxis | Propia | XML |
| Tipos de datos | Casi ninguno | Muchos y ampliables |
| Rangos y patrones | No | Sí |
| Espacios de nombres | No | Sí |
| Unicidad y referencias | `ID` / `IDREF` | `xs:unique`, `xs:key`, `xs:keyref` |

### Validar desde Java

```java
import java.io.File;
import java.io.IOException;
import javax.xml.XMLConstants;
import javax.xml.transform.stream.StreamSource;
import javax.xml.validation.Schema;
import javax.xml.validation.SchemaFactory;
import javax.xml.validation.Validator;
import org.xml.sax.SAXException;

public class Validador {
    public static boolean esValido(File xml, File xsd) throws IOException, SAXException {
        SchemaFactory fabrica = SchemaFactory.newInstance(XMLConstants.W3C_XML_SCHEMA_NS_URI);
        Schema esquema = fabrica.newSchema(xsd);
        Validator validador = esquema.newValidator();
        try {
            validador.validate(new StreamSource(xml));
            return true;
        } catch (SAXException e) {
            System.err.println("No válido: " + e.getMessage());
            return false;
        }
    }
}
```

## XPath

XPath selecciona nodos de un árbol XML mediante rutas.

| Expresión | Selecciona |
| --- | --- |
| `/alumnos/alumno` | Los `alumno` hijos de la raíz |
| `//nombre` | Todos los `nombre`, a cualquier profundidad |
| `//alumno/@id` | Los atributos `id` |
| `//alumno[1]` | El primer `alumno` de cada padre (se cuenta desde 1) |
| `//alumno[last()]` | El último |
| `//alumno[nota >= 7]/nombre` | Nombres con nota de 7 o más |
| `//alumno[@repetidor='true']` | Los repetidores |
| `count(//alumno)` | Número de alumnos |
| `sum(//nota) div count(//nota)` | Nota media |

Ejes útiles: `child::`, `parent::` (`..`), `descendant::`, `ancestor::`,
`following-sibling::`.

```bash
xmllint --xpath "//alumno[nota >= 7]/nombre/text()" alumnos.xml
```

## XSLT

XSLT transforma un XML en HTML, texto u otro XML mediante **plantillas** que se aplican a los
nodos que coinciden con una expresión XPath.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:output method="html" encoding="UTF-8" indent="yes"/>

  <xsl:template match="/alumnos">
    <html>
      <body>
        <h1>Curso <xsl:value-of select="@curso"/></h1>
        <table>
          <tr><th>Nombre</th><th>Nota</th></tr>
          <xsl:apply-templates select="alumno">
            <xsl:sort select="nota" data-type="number" order="descending"/>
          </xsl:apply-templates>
        </table>
      </body>
    </html>
  </xsl:template>

  <xsl:template match="alumno">
    <tr>
      <td><xsl:value-of select="nombre"/></td>
      <td><xsl:value-of select="nota"/></td>
    </tr>
  </xsl:template>
</xsl:stylesheet>
```

```bash
xsltproc informe.xsl alumnos.xml > informe.html
```

```java
import java.io.File;
import javax.xml.transform.Transformer;
import javax.xml.transform.TransformerException;
import javax.xml.transform.TransformerFactory;
import javax.xml.transform.stream.StreamResult;
import javax.xml.transform.stream.StreamSource;

public class Transformar {
    public static void main(String[] args) throws TransformerException {
        Transformer t = TransformerFactory.newInstance()
                .newTransformer(new StreamSource(new File("informe.xsl")));
        t.transform(new StreamSource(new File("alumnos.xml")),
                new StreamResult(new File("informe.html")));
    }
}
```

El JDK incluye un procesador XSLT **1.0**. Para XSLT 2.0 o 3.0 se usa Saxon.

## Procesar XML en Java: DOM, SAX y StAX

| API | Modelo | Memoria | ¿Modifica? | Uso ideal |
| --- | --- | --- | --- | --- |
| DOM | Árbol completo en memoria | Alta | Sí | Documentos pequeños o medianos |
| SAX | Eventos empujados al programa (*push*) | Baja | No | Lectura de documentos enormes |
| StAX | El programa pide eventos (*pull*) | Baja | Escribe en flujo | Grandes, con control del recorrido |
| JAXB | Objetos anotados | Alta | Sí, vía objetos | Mapear XML a clases |

### DOM: leer, modificar y guardar

```java
import java.io.File;
import javax.xml.parsers.DocumentBuilder;
import javax.xml.parsers.DocumentBuilderFactory;
import javax.xml.transform.OutputKeys;
import javax.xml.transform.Transformer;
import javax.xml.transform.TransformerFactory;
import javax.xml.transform.dom.DOMSource;
import javax.xml.transform.stream.StreamResult;
import org.w3c.dom.Document;
import org.w3c.dom.Element;
import org.w3c.dom.NodeList;

public class EjemploDom {
    public static void main(String[] args) throws Exception {
        var fabrica = DocumentBuilderFactory.newInstance();
        // Protección frente a ataques XXE: no admitir DOCTYPE
        fabrica.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
        DocumentBuilder constructor = fabrica.newDocumentBuilder();
        Document doc = constructor.parse(new File("alumnos.xml"));

        // Leer
        NodeList lista = doc.getElementsByTagName("alumno");
        for (int i = 0; i < lista.getLength(); i++) {
            Element alumno = (Element) lista.item(i);
            System.out.println(alumno.getAttribute("id") + " " + texto(alumno, "nombre"));
        }

        // Añadir
        Element nuevo = doc.createElement("alumno");
        nuevo.setAttribute("id", "a3");
        agregar(doc, nuevo, "nombre", "Marta Gil");
        agregar(doc, nuevo, "email", "marta@example.com");
        agregar(doc, nuevo, "nota", "9.2");
        doc.getDocumentElement().appendChild(nuevo);

        // Guardar
        Transformer t = TransformerFactory.newInstance().newTransformer();
        t.setOutputProperty(OutputKeys.INDENT, "yes");
        t.setOutputProperty(OutputKeys.ENCODING, "UTF-8");
        t.transform(new DOMSource(doc), new StreamResult(new File("alumnos-nuevo.xml")));
    }

    private static String texto(Element padre, String etiqueta) {
        return padre.getElementsByTagName(etiqueta).item(0).getTextContent();
    }

    private static void agregar(Document doc, Element padre, String etiqueta, String valor) {
        Element hijo = doc.createElement(etiqueta);
        hijo.setTextContent(valor);
        padre.appendChild(hijo);
    }
}
```

:::aviso{title="Los espacios en blanco también son nodos"}
`getChildNodes()` devuelve también nodos de texto con la sangría. Filtra con
`nodo.getNodeType() == Node.ELEMENT_NODE` o busca por nombre de etiqueta.
:::

### XPath desde Java

```java
import java.io.File;
import javax.xml.parsers.DocumentBuilderFactory;
import javax.xml.xpath.XPath;
import javax.xml.xpath.XPathConstants;
import javax.xml.xpath.XPathFactory;
import org.w3c.dom.Document;
import org.w3c.dom.NodeList;

public class EjemploXPath {
    public static void main(String[] args) throws Exception {
        Document doc = DocumentBuilderFactory.newInstance().newDocumentBuilder()
                .parse(new File("alumnos.xml"));
        XPath xpath = XPathFactory.newInstance().newXPath();

        var aprobados = (NodeList) xpath.evaluate("//alumno[nota >= 5]/nombre", doc,
                XPathConstants.NODESET);
        for (int i = 0; i < aprobados.getLength(); i++) {
            System.out.println(aprobados.item(i).getTextContent());
        }

        double media = (Double) xpath.evaluate("sum(//nota) div count(//nota)", doc,
                XPathConstants.NUMBER);
        System.out.println("Media: " + media);
    }
}
```

### SAX

```java
import java.io.File;
import javax.xml.parsers.SAXParserFactory;
import org.xml.sax.Attributes;
import org.xml.sax.helpers.DefaultHandler;

public class EjemploSax {
    static class Manejador extends DefaultHandler {
        private final StringBuilder texto = new StringBuilder();
        int total;

        @Override
        public void startElement(String uri, String local, String nombre, Attributes atributos) {
            texto.setLength(0);
            if (nombre.equals("alumno")) total++;
        }

        @Override
        public void characters(char[] ch, int inicio, int longitud) {
            texto.append(ch, inicio, longitud);   // puede llegar en varios trozos
        }

        @Override
        public void endElement(String uri, String local, String nombre) {
            if (nombre.equals("nombre")) System.out.println(texto);
        }
    }

    public static void main(String[] args) throws Exception {
        var manejador = new Manejador();
        SAXParserFactory.newInstance().newSAXParser().parse(new File("alumnos.xml"), manejador);
        System.out.println("Total: " + manejador.total);
    }
}
```

### StAX: leer y escribir en flujo

```java
import java.nio.file.Files;
import java.nio.file.Path;
import javax.xml.stream.XMLInputFactory;
import javax.xml.stream.XMLOutputFactory;
import javax.xml.stream.XMLStreamConstants;
import javax.xml.stream.XMLStreamReader;
import javax.xml.stream.XMLStreamWriter;

public class EjemploStax {
    public static void main(String[] args) throws Exception {
        try (var in = Files.newInputStream(Path.of("alumnos.xml"))) {
            XMLStreamReader lector = XMLInputFactory.newFactory().createXMLStreamReader(in);
            while (lector.hasNext()) {
                if (lector.next() == XMLStreamConstants.START_ELEMENT
                        && lector.getLocalName().equals("nombre")) {
                    System.out.println(lector.getElementText());
                }
            }
            lector.close();
        }

        try (var out = Files.newOutputStream(Path.of("salida.xml"))) {
            XMLStreamWriter w = XMLOutputFactory.newFactory().createXMLStreamWriter(out, "UTF-8");
            w.writeStartDocument("UTF-8", "1.0");
            w.writeStartElement("alumnos");
            w.writeStartElement("alumno");
            w.writeAttribute("id", "a1");
            w.writeCharacters("Ana");          // escapa los caracteres reservados
            w.writeEndElement();
            w.writeEndElement();
            w.writeEndDocument();
            w.close();
        }
    }
}
```

### JAXB: XML y objetos

JAXB dejó de formar parte del JDK en Java 11. Con Maven:

```xml
<dependency>
  <groupId>jakarta.xml.bind</groupId>
  <artifactId>jakarta.xml.bind-api</artifactId>
  <version>4.0.2</version>
</dependency>
<dependency>
  <groupId>org.glassfish.jaxb</groupId>
  <artifactId>jaxb-runtime</artifactId>
  <version>4.0.5</version>
  <scope>runtime</scope>
</dependency>
```

```java
import jakarta.xml.bind.JAXBContext;
import jakarta.xml.bind.Marshaller;
import jakarta.xml.bind.annotation.XmlAccessType;
import jakarta.xml.bind.annotation.XmlAccessorType;
import jakarta.xml.bind.annotation.XmlAttribute;
import jakarta.xml.bind.annotation.XmlElement;
import jakarta.xml.bind.annotation.XmlRootElement;
import java.io.File;
import java.util.ArrayList;
import java.util.List;

public class EjemploJaxb {

    @XmlAccessorType(XmlAccessType.FIELD)
    public static class Alumno {
        @XmlAttribute
        private String id;
        private String nombre;
        private String email;
        private double nota;

        public Alumno() { }                 // obligatorio para JAXB

        public Alumno(String id, String nombre, String email, double nota) {
            this.id = id;
            this.nombre = nombre;
            this.email = email;
            this.nota = nota;
        }
    }

    @XmlRootElement(name = "alumnos")
    @XmlAccessorType(XmlAccessType.FIELD)
    public static class Alumnos {
        @XmlAttribute
        private String curso = "2DAM";

        @XmlElement(name = "alumno")
        private List<Alumno> lista = new ArrayList<>();
    }

    public static void main(String[] args) throws Exception {
        var datos = new Alumnos();
        datos.lista.add(new Alumno("a1", "Ana Ruiz", "ana@example.com", 8.5));

        JAXBContext contexto = JAXBContext.newInstance(Alumnos.class);
        Marshaller m = contexto.createMarshaller();
        m.setProperty(Marshaller.JAXB_FORMATTED_OUTPUT, true);
        m.marshal(datos, new File("jaxb.xml"));

        var leidos = (Alumnos) contexto.createUnmarshaller().unmarshal(new File("jaxb.xml"));
        System.out.println(leidos.lista.size() + " alumnos leídos");
    }
}
```

:::peligro{title="XML de origen externo"}
Un `DOCTYPE` malicioso puede leer ficheros del servidor (**XXE**) o agotar la memoria con
entidades anidadas. Desactiva los DTD externos en los analizadores cuando no los necesites.
:::

## JSON

### Modelo de datos

```json
{
  "curso": "2DAM",
  "alumnos": [
    {
      "id": "a1",
      "nombre": "Ana Ruiz",
      "nota": 8.5,
      "repetidor": false,
      "telefono": null,
      "modulos": ["AD", "PSP"]
    }
  ]
}
```

| Tipo JSON | Ejemplo | Equivalente habitual en Java |
| --- | --- | --- |
| Objeto | `{"a": 1}` | Clase, `record`, `Map` |
| Array | `[1, 2]` | `List`, array |
| Cadena | `"texto"` | `String` |
| Número | `8.5` | `int`, `long`, `double`, `BigDecimal` |
| Booleano | `true` | `boolean` |
| Nulo | `null` | `null` |

Reglas que se olvidan: claves y cadenas con **comillas dobles**, sin comas finales, sin
comentarios y sin tipo fecha (se usa texto ISO 8601, por ejemplo `"2026-12-14"`).

### JSON Schema

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "required": ["id", "nombre", "nota"],
  "properties": {
    "id": { "type": "string" },
    "nombre": { "type": "string", "minLength": 1 },
    "nota": { "type": "number", "minimum": 0, "maximum": 10 },
    "modulos": { "type": "array", "items": { "type": "string" }, "uniqueItems": true }
  },
  "additionalProperties": true
}
```

El JDK no valida JSON Schema; se usan bibliotecas como `com.networknt:json-schema-validator`.

## JSON en Java con Jackson

El JDK no incluye un analizador de JSON. Las bibliotecas más usadas son **Jackson** y **Gson**.

```xml
<dependency>
  <groupId>com.fasterxml.jackson.core</groupId>
  <artifactId>jackson-databind</artifactId>
  <version>2.19.2</version>
</dependency>
```

:::nota{title="Jackson 2 y Jackson 3"}
Los ejemplos usan Jackson 2, el más extendido. Jackson 3 cambia el `groupId` y los paquetes a
`tools.jackson` (salvo las anotaciones) y sus excepciones dejan de ser comprobadas. Los
conceptos son los mismos.
:::

### Mapeo a objetos

```java
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import java.io.File;
import java.io.IOException;
import java.util.List;

public class EjemploJackson {

    public static class Alumno {
        public String id;
        public String nombre;
        public double nota;

        public Alumno() { }

        public Alumno(String id, String nombre, double nota) {
            this.id = id;
            this.nombre = nombre;
            this.nota = nota;
        }
    }

    public static void main(String[] args) throws IOException {
        var mapper = new ObjectMapper().enable(SerializationFeature.INDENT_OUTPUT);
        var fichero = new File("alumnos.json");

        mapper.writeValue(fichero, List.of(new Alumno("a1", "Ana", 8.5),
                new Alumno("a2", "Luis", 6.0)));

        List<Alumno> leidos = mapper.readValue(fichero, new TypeReference<List<Alumno>>() { });
        leidos.forEach(a -> System.out.println(a.nombre + " " + a.nota));
    }
}
```

`TypeReference` es necesario porque Java borra los tipos genéricos en ejecución.

| Anotación | Efecto |
| --- | --- |
| `@JsonProperty("nombre_completo")` | Cambia el nombre de la clave |
| `@JsonIgnore` | Excluye un atributo |
| `@JsonInclude(Include.NON_NULL)` | Omite los nulos |
| `@JsonIgnoreProperties(ignoreUnknown = true)` | Tolera claves desconocidas |

Para fechas `java.time` con Jackson 2 se añade `jackson-datatype-jsr310`.

### Modelo de árbol

Útil cuando la estructura es desconocida o solo interesa una parte.

```java
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import java.io.IOException;

public class EjemploArbol {
    public static void main(String[] args) throws IOException {
        var mapper = new ObjectMapper();
        JsonNode raiz = mapper.readTree("""
                {"curso":"2DAM","alumnos":[{"nombre":"Ana","nota":8.5}]}
                """);

        for (JsonNode alumno : raiz.path("alumnos")) {
            System.out.println(alumno.path("nombre").asText() + " "
                    + alumno.path("nota").asDouble());
        }
        ((ObjectNode) raiz).put("aula", "B12");
        System.out.println(mapper.writeValueAsString(raiz));
    }
}
```

`path` devuelve un nodo «ausente» si la clave no existe; `get` devuelve `null`.

Para ficheros enormes, Jackson ofrece además una API de flujo (`JsonParser`), equivalente a
StAX.

## Convertir XML en JSON

La vía robusta es pasar por objetos: XML → clases (JAXB o DOM) → JSON (Jackson). Las
conversiones automáticas son ambiguas: en XML no se distingue un elemento único de una lista de
un elemento, ni un número de un texto.

## Criterio de elección

| Necesidad | XML | JSON |
| --- | --- | --- |
| Documentos con validación formal | Muy adecuado (XSD) | Con JSON Schema |
| Texto con marcas mezcladas | Sí | No |
| Intercambio con APIs web | Posible, más verboso | Formato dominante |
| Transformaciones declarativas | XSLT | Requiere código |
| Espacios de nombres y comentarios | Sí | No |
| Legibilidad y tamaño | Más extenso | Más compacto |

## Errores habituales

- Confundir «bien formado» con «válido».
- Generar XML o JSON concatenando cadenas: se rompe con comillas o `&`.
- Olvidar el constructor sin argumentos en JAXB.
- Guardar fechas o importes en formatos ambiguos.
- Cargar con DOM un documento de varios gigabytes.

## Ejercicios

Todos usan el `alumnos.xml` del principio del tema.

::::ejercicio{#ej-3-1 title="Encuentra los errores"}
¿Por qué este documento no está bien formado?

```text
<?xml version="1.0" encoding="UTF-8"?>
<alumno id=1>
  <Nombre>Ana & Luis</nombre>
  <activo>
</alumno>
<alumno/>
```

:::solucion
1. El atributo `id` no está entre comillas.
2. `<Nombre>` y `</nombre>` no coinciden (distingue mayúsculas).
3. `&` debe escribirse `&amp;`.
4. `<activo>` no se cierra.
5. Hay dos elementos raíz.
:::
::::

::::ejercicio{#ej-3-2 title="Consultas XPath"}
Escribe expresiones para obtener: (a) el email del alumno `a2`; (b) cuántos aprobados hay;
(c) el nombre de quien tiene la nota más alta.

:::solucion
- (a) `//alumno[@id='a2']/email`
- (b) `count(//alumno[nota >= 5])`
- (c) `//alumno[not(nota < //alumno/nota)]/nombre`
:::
::::

::::ejercicio{#ej-3-3 title="Restricciones en XSD"}
Haz que el atributo `id` siga el patrón `a` seguido de uno o más dígitos.

:::solucion
```xml
<xs:simpleType name="tipoId" xmlns:xs="http://www.w3.org/2001/XMLSchema">
  <xs:restriction base="xs:ID">
    <xs:pattern value="a[0-9]+"/>
  </xs:restriction>
</xs:simpleType>
```

Se declara dentro de `xs:schema` y se usa con `<xs:attribute name="id" type="tipoId"/>`.
:::
::::

::::ejercicio{#ej-3-4 title="Conversor XML a JSON"}
Lee `alumnos.xml` con DOM y genera `alumnos.json` con un array de objetos `id`, `nombre` y
`nota` (la nota como número).

:::solucion
```java
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import java.io.File;
import javax.xml.parsers.DocumentBuilderFactory;
import org.w3c.dom.Element;

public class XmlAJson {
    public static void main(String[] args) throws Exception {
        var doc = DocumentBuilderFactory.newInstance().newDocumentBuilder()
                .parse(new File("alumnos.xml"));
        var mapper = new ObjectMapper();
        ArrayNode salida = mapper.createArrayNode();

        var lista = doc.getElementsByTagName("alumno");
        for (int i = 0; i < lista.getLength(); i++) {
            var e = (Element) lista.item(i);
            salida.addObject()
                    .put("id", e.getAttribute("id"))
                    .put("nombre", e.getElementsByTagName("nombre").item(0).getTextContent())
                    .put("nota", Double.parseDouble(
                            e.getElementsByTagName("nota").item(0).getTextContent()));
        }
        mapper.writerWithDefaultPrettyPrinter().writeValue(new File("alumnos.json"), salida);
    }
}
```
:::
::::

## Resumen

- XML y JSON representan datos jerárquicos en texto.
- Bien formado es sintaxis; válido es cumplir un DTD o un XSD.
- XPath selecciona y XSLT transforma.
- DOM facilita modificar; SAX y StAX ahorran memoria; JAXB mapea objetos.
- JSON es compacto y dominante en APIs; en Java se procesa con bibliotecas como Jackson.
- Los documentos externos son datos no fiables: valida y configura bien los analizadores.
