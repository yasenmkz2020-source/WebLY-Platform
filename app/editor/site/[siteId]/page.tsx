"use client";
import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { SiteEditor, SiteData } from '@/components/SiteEditor';

// Mock Data Structure matching the request
const MOCK_SITE: SiteData = {
    id: 'site_123',
    name: 'My Website',
    brandColor: '#7c3aed',
    template: 'business',
    productName: 'My Brand',
    productDescription: 'Best services',
    price: 0,
    createdAt: new Date().toISOString(),

    // Pages List (Home, About, Contact)
    pages: [
        {
            id: 'page_home',
            type: 'landing',
            name: 'Home',
            sections: [
                // Example Hero Section
                {
                    id: 'sec_hero',
                    type: 'hero',
                    style: { paddingY: 'lg', backgroundColor: '#ffffff', textAlign: 'center' },
                    content: { headline: 'Welcome to Our Website', subheadline: 'We create amazing digital experiences.', buttonText: 'Get Started' },
                    rows: []
                }
            ]
        },
        {
            id: 'page_about',
            type: 'landing',
            name: 'About',
            sections: []
        },
        {
            id: 'page_contact',
            type: 'landing',
            name: 'Contact',
            sections: []
        }
    ],

    // Global Sections
    header: {
        id: 'global_header',
        type: 'header',
        style: { paddingY: 'sm', backgroundColor: '#ffffff', border: 'bottom' },
        content: {},
        rows: [] // Empty blocks for now, would contain Nav Menu
    },
    footer: {
        id: 'global_footer',
        type: 'footer',
        style: { paddingY: 'lg', backgroundColor: '#1f2937', textColor: '#ffffff' },
        content: {},
        rows: []
    },
    globalStyles: { fontFamily: 'Cairo', accentColor: '#7c3aed' }
};

export default function SiteEditorPage() {
    const params = useParams();
    const router = useRouter();
    const siteId = params.siteId as string;

    // In real app, fetch site by ID here
    const [site, setSite] = useState<SiteData>(MOCK_SITE);

    const handleSave = (updatedSite: SiteData) => {
        console.log('Saving site:', updatedSite);
        setSite(updatedSite);
        // Toast would show up here
    };

    return (
        <SiteEditor
            site={site}
            onSave={handleSave}
            onBack={() => router.push('/dashboard/sites')}
            onPublish={() => console.log('Publishing...')}
        />
    );
}
