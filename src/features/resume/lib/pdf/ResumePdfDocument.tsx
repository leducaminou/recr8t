import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
} from "@react-pdf/renderer";
import type { ResumeVersion, ResumeSection } from "@/app/generated/prisma";
import type { CvTheme } from "../cv-theme";
import type {
  PersonalInfoData, ExperienceData, EducationData, SkillsData,
  LanguagesData, SummaryData, CertificationsData, CustomData,
} from "../../types/section-data";
import type { SectionType } from "../../types/section-data";

const styles = StyleSheet.create({
  page: { padding: 40, fontFamily: "Helvetica", fontSize: 10 },
  name: { fontSize: 20, fontFamily: "Helvetica-Bold", marginBottom: 2 },
  jobTitle: { fontSize: 12, marginBottom: 8 },
  contactRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16, fontSize: 9, color: "#555" },
  sectionTitle: { fontSize: 8, fontFamily: "Helvetica-Bold", textTransform: "uppercase", letterSpacing: 1, marginBottom: 4, paddingBottom: 2 },
  sectionDivider: { borderBottomWidth: 1, marginBottom: 8 },
  itemTitle: { fontFamily: "Helvetica-Bold", fontSize: 10 },
  itemSub: { fontSize: 9, color: "#444" },
  itemDate: { fontSize: 9, color: "#777" },
  itemDesc: { fontSize: 9, color: "#444", marginTop: 2 },
  tag: { borderWidth: 1, borderRadius: 4, paddingHorizontal: 4, paddingVertical: 1, fontSize: 8 },
  tagsRow: { flexDirection: "row", flexWrap: "wrap", gap: 4, marginTop: 4 },
  mb4: { marginBottom: 4 },
  mb8: { marginBottom: 8 },
  mb12: { marginBottom: 12 },
  row: { flexDirection: "row", justifyContent: "space-between" },
});

function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
}

function formatDate(date: string): string {
  if (!date) return "";
  const [year, month] = date.split("-");
  if (!month) return year;
  const months = ["jan.", "fév.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
  return `${months[parseInt(month) - 1]} ${year}`;
}

interface Props {
  resume: ResumeVersion & { sections: ResumeSection[] };
  theme: CvTheme;
}

export function ResumePdfDocument({ resume, theme }: Props): React.ReactElement {
  const sections = resume.sections
    .filter((s) => s.isVisible)
    .sort((a, b) => a.order - b.order);

  const accent = theme.accentColor;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {sections.map((section) => {
          const type = section.type as SectionType;
          const d = section.data as object;

          if (type === "PERSONAL_INFO") {
            const data = d as PersonalInfoData;
            return (
              <View key={section.id} style={styles.mb12}>
                <Text style={styles.name}>{data.firstName} {data.lastName}</Text>
                {data.title && <Text style={[styles.jobTitle, { color: accent }]}>{data.title}</Text>}
                <View style={styles.contactRow}>
                  {data.email ? <Text>{data.email}</Text> : null}
                  {data.phone ? <Text>{data.phone}</Text> : null}
                  {data.location ? <Text>{data.location}</Text> : null}
                </View>
              </View>
            );
          }

          if (type === "SUMMARY") {
            const data = d as SummaryData;
            if (!data.content) return null;
            return (
              <View key={section.id} style={styles.mb12}>
                <Text style={[styles.sectionTitle, { color: accent }]}>Profil</Text>
                <View style={[styles.sectionDivider, { borderBottomColor: accent }]} />
                <Text style={styles.itemDesc}>{stripHtml(data.content)}</Text>
              </View>
            );
          }

          if (type === "EXPERIENCE") {
            const data = d as ExperienceData;
            if (!data.items?.length) return null;
            return (
              <View key={section.id} style={styles.mb12}>
                <Text style={[styles.sectionTitle, { color: accent }]}>Expérience</Text>
                <View style={[styles.sectionDivider, { borderBottomColor: accent }]} />
                {data.items.map((item) => (
                  <View key={item.id} style={styles.mb8}>
                    <View style={styles.row}>
                      <Text style={styles.itemTitle}>{item.position}</Text>
                      <Text style={styles.itemDate}>{formatDate(item.startDate)}{item.startDate && " – "}{item.isCurrent ? "Présent" : formatDate(item.endDate)}</Text>
                    </View>
                    <Text style={[styles.itemSub, { color: accent }]}>{item.company}{item.location ? ` · ${item.location}` : ""}</Text>
                    {item.description && <Text style={styles.itemDesc}>{stripHtml(item.description)}</Text>}
                  </View>
                ))}
              </View>
            );
          }

          if (type === "EDUCATION") {
            const data = d as EducationData;
            if (!data.items?.length) return null;
            return (
              <View key={section.id} style={styles.mb12}>
                <Text style={[styles.sectionTitle, { color: accent }]}>Formation</Text>
                <View style={[styles.sectionDivider, { borderBottomColor: accent }]} />
                {data.items.map((item) => (
                  <View key={item.id} style={styles.mb8}>
                    <View style={styles.row}>
                      <Text style={styles.itemTitle}>{item.degree}{item.field ? ` – ${item.field}` : ""}</Text>
                      <Text style={styles.itemDate}>{formatDate(item.startDate)}{item.startDate && " – "}{item.isCurrent ? "Présent" : formatDate(item.endDate)}</Text>
                    </View>
                    <Text style={[styles.itemSub, { color: accent }]}>{item.institution}</Text>
                  </View>
                ))}
              </View>
            );
          }

          if (type === "SKILLS") {
            const data = d as SkillsData;
            if (!data.items?.length) return null;
            return (
              <View key={section.id} style={styles.mb12}>
                <Text style={[styles.sectionTitle, { color: accent }]}>Compétences</Text>
                <View style={[styles.sectionDivider, { borderBottomColor: accent }]} />
                <View style={styles.tagsRow}>
                  {data.items.map((item) => (
                    <View key={item.id} style={[styles.tag, { borderColor: accent }]}>
                      <Text style={{ color: accent }}>{item.name}</Text>
                    </View>
                  ))}
                </View>
              </View>
            );
          }

          if (type === "LANGUAGES") {
            const data = d as LanguagesData;
            if (!data.items?.length) return null;
            return (
              <View key={section.id} style={styles.mb12}>
                <Text style={[styles.sectionTitle, { color: accent }]}>Langues</Text>
                <View style={[styles.sectionDivider, { borderBottomColor: accent }]} />
                {data.items.map((item) => (
                  <View key={item.id} style={[styles.row, styles.mb4]}>
                    <Text style={{ fontSize: 9 }}>{item.name}</Text>
                    <Text style={styles.itemDate}>{item.level}</Text>
                  </View>
                ))}
              </View>
            );
          }

          if (type === "CERTIFICATIONS") {
            const data = d as CertificationsData;
            if (!data.items?.length) return null;
            return (
              <View key={section.id} style={styles.mb12}>
                <Text style={[styles.sectionTitle, { color: accent }]}>Certifications</Text>
                <View style={[styles.sectionDivider, { borderBottomColor: accent }]} />
                {data.items.map((item) => (
                  <View key={item.id} style={[styles.row, styles.mb4]}>
                    <Text style={{ fontSize: 9 }}>{item.name}{item.issuer ? ` · ${item.issuer}` : ""}</Text>
                    {item.date && <Text style={styles.itemDate}>{formatDate(item.date)}</Text>}
                  </View>
                ))}
              </View>
            );
          }

          if (type === "CUSTOM") {
            const data = d as CustomData;
            return (
              <View key={section.id} style={styles.mb12}>
                {data.title && <Text style={[styles.sectionTitle, { color: accent }]}>{data.title}</Text>}
                <View style={[styles.sectionDivider, { borderBottomColor: accent }]} />
                {data.content && <Text style={styles.itemDesc}>{stripHtml(data.content)}</Text>}
              </View>
            );
          }

          return null;
        })}
      </Page>
    </Document>
  );
}
