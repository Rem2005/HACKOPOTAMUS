import React, { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import { useTranslation } from 'react-i18next'; // Import the i18n hook

interface Resource {
  id: string;
  title: string;
  description: string;
  link?: string;
}

const Resources: React.FC = () => {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const { t } = useTranslation(); // Initialize the translation hook

  useEffect(() => {
    const fetchResources = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "resources"));
        const data: Resource[] = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...(doc.data() as Omit<Resource, 'id'>), // Correct TS type assertion
        }));
        setResources(data);
      } catch (err) {
        console.error("Error fetching resources:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchResources();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center mt-10">
        <p className="text-xl font-semibold text-gray-700">{t('resources_loading')}</p>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6 text-center">{t('resources_title')}</h1>
      {resources.length === 0 ? (
        <p className="text-center text-gray-600">{t('resources_none_available')}</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {resources.map((res) => (
            <div
              key={res.id}
              className="bg-white rounded-2xl shadow-md p-5 hover:shadow-lg transition"
            >
              <h2 className="text-lg font-semibold mb-2">{res.title}</h2>
              <p className="text-sm text-gray-600 mb-3">{res.description}</p>
              {res.link && (
                <a
                  href={res.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline text-sm font-medium"
                >
                  {t('view_resource_link')} →
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Resources;