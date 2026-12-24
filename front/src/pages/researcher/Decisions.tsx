import React, { useState, useEffect } from 'react';
import { FileText, Calendar, User, CheckCircle, XCircle, Clock, Download, Eye } from 'lucide-react';

interface Decision {
  id: number;
  protocolid: number;
  protocolcode: string;
  deliberationnumber: string;
  researchtitle: string;
  protocolreference: string;
  principalinvestigator: string;
  requesterreference: string;
  researchsite: string;
  deliberationdate: string;
  documentation: string;
  scientificconception: boolean;
  participantprotection: boolean;
  dataconfidentiality: boolean;
  consentprocess: boolean;
  researchbudget: boolean;
  cvdocuments: boolean;
  observations: string;
  reserves: string;
  recommendations: string;
  decision: string;
  memberspresent: string;
  rapporteur: string;
  evaluationdate: string;
  presidentsignaturedate: string;
  presidentname: string;
  presidentsignature: string;
  presidentsignatureuploaded: string;
  rapporteursignature: string;
  rapporteur: string;
  institution?: string;
  participants?: string;
  duration?: string;
  description?: string;
  studytype?: string;
  ethical_considerations?: string;
  protocol_file_name?: string;
  consent_form_file_name?: string;
  cv_files_names?: string;
  payment_receipt_file_name?: string;
  payment_status?: string;
}

const ResearcherDecisions = () => {
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDecision, setSelectedDecision] = useState<Decision | null>(null);

  useEffect(() => {
    fetchDecisions();
  }, []);

  const fetchDecisions = async () => {
    try {
      const userData = localStorage.getItem('userData');
      let userId = '1';
      let userRole = 'researcher';
      let token = localStorage.getItem('authToken') || localStorage.getItem('token') || '';
      if (userData) {
        try {
          const user = JSON.parse(userData);
          userId = user.id?.toString() || userId;
          userRole = user.role || userRole;
        } catch {}
      }
      const response = await fetch('/api/researcher/decisions', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'X-User-ID': userId,
          'X-User-Role': userRole
        }
      });

      if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}`);
      }

      const data = await response.json();
      if (data.success) {
        setDecisions(data.decisions);
      } else {
        setError(data.error || 'Erreur inconnue');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  const getDecisionBadge = (decision: string) => {
    switch (decision) {
      case 'FAVORABLE':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
            <CheckCircle className="w-4 h-4 mr-1" />
            Favorable
          </span>
        );
      case 'NON_FAVORABLE':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
            <XCircle className="w-4 h-4 mr-1" />
            Non Favorable
          </span>
        );
      case 'AJOURNE':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800">
            <Clock className="w-4 h-4 mr-1" />
            Ajourné
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800">
            {decision}
          </span>
        );
    }
  };

  const downloadDecisionPDF = (decision: Decision) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    
    let membresHtml = 'Aucun membre spécifié';
    try {
      const membres = decision.memberspresent && decision.memberspresent !== '[]'
        ? JSON.parse(decision.memberspresent) : [];
      if (membres.length > 0) membresHtml = membres.map((m: string) => `<li>${m}</li>`).join('');
    } catch {}

    printWindow.document.write(`
      <!DOCTYPE html><html><head>
      <meta charset="UTF-8">
      <title>Décision - ${decision.deliberationnumber}</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 30px; color: #333; }
        h1 { color: #1a5276; text-align: center; border-bottom: 2px solid #1a5276; padding-bottom: 10px; }
        h2 { color: #2c3e50; margin-top: 20px; }
        .badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-weight: bold; }
        .favorable { background: #d4edda; color: #155724; }
        .ajourne { background: #fff3cd; color: #856404; }
        .non-favorable { background: #f8d7da; color: #721c24; }
        .section { background: #f8f9fa; padding: 15px; border-radius: 5px; margin: 10px 0; }
        .sig-box { border: 1px solid #ccc; padding: 10px; margin: 10px 0; min-height: 80px; }
        .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
        @media print { body { padding: 10px; } }
      </style>
      </head><body>
      <h1>DéCISION OFFICIELLE DU COMITÉ D'ÉTHIQUE</h1>
      <p style="text-align:center">Délibération N°: <strong>${decision.deliberationnumber || 'N/A'}</strong></p>
      
      <h2>Protocole</h2>
      <div class="section">
        <p><b>Code:</b> ${decision.protocolcode}</p>
        <p><b>Titre:</b> ${decision.researchtitle}</p>
        <p><b>Investigateur:</b> ${decision.principalinvestigator}</p>
        <p><b>Institution:</b> ${decision.institution || 'N/A'}</p>
        <p><b>Date de délibération:</b> ${decision.deliberationdate ? new Date(decision.deliberationdate).toLocaleDateString('fr-FR') : 'N/A'}</p>
      </div>

      <h2>Décision</h2>
      <div class="section">
        <span class="badge ${decision.decision === 'FAVORABLE' ? 'favorable' : decision.decision === 'AJOURNE' ? 'ajourne' : 'non-favorable'}">
          ${decision.decision === 'FAVORABLE' ? 'Favorable' : decision.decision === 'AJOURNE' ? 'Ajourné' : 'Non Favorable'}
        </span>
        ${decision.observations ? `<p><b>Observations:</b> ${decision.observations}</p>` : ''}
        ${decision.reserves ? `<p><b>Réserves:</b> ${decision.reserves}</p>` : ''}
        ${decision.recommendations ? `<p><b>Recommandations:</b> ${decision.recommendations}</p>` : ''}
      </div>

      <h2>Membres ayant siégé</h2>
      <div class="section"><ul>${membresHtml}</ul></div>

      <h2>Signatures</h2>
      <div class="grid">
        <div>
          <p><b>Le Rapporteur: ${decision.rapporteur || ''}</b></p>
          <div class="sig-box">
            ${decision.rapporteursignature && decision.rapporteursignature.startsWith('data:image')
              ? `<img src="${decision.rapporteursignature}" style="max-height:70px"/>`
              : '<p style="color:#999">Signature non disponible</p>'}
          </div>
        </div>
        <div>
          <p><b>Le Président: ${decision.presidentname || ''}</b></p>
          <div class="sig-box">
            ${decision.presidentsignatureuploaded && decision.presidentsignatureuploaded.startsWith('data:image')
              ? `<img src="${decision.presidentsignatureuploaded}" style="max-height:70px"/>`
              : '<p style="color:#999">Signature non disponible</p>'}
          </div>
          <p style="font-size:12px;color:#666">${decision.presidentsignaturedate ? new Date(decision.presidentsignaturedate).toLocaleDateString('fr-FR') : ''}</p>
        </div>
      </div>
      </body></html>
    `);
    printWindow.document.close();
    setTimeout(() => printWindow.print(), 500);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-md p-4">
        <div className="flex">
          <XCircle className="h-5 w-5 text-red-400" />
          <div className="ml-3">
            <h3 className="text-sm font-medium text-red-800">Erreur</h3>
            <p className="mt-1 text-sm text-red-700">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white shadow-sm rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Décisions du Comité</h2>
            <p className="text-gray-600 mt-1">
              Décisions officielles signées par le président du comité d'éthique
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <FileText className="h-6 w-6 text-blue-600" />
            <span className="text-lg font-semibold text-blue-600">
              {decisions.length} décision{decisions.length > 1 ? 's' : ''}
            </span>
          </div>
        </div>
      </div>

      {decisions.length === 0 ? (
        <div className="bg-white shadow-sm rounded-lg p-12 text-center">
          <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Aucune décision reçue</h3>
          <p className="text-gray-500">
            Vous n'avez pas encore reçu de décision signée du comité d'éthique.
          </p>
        </div>
      ) : (
        <div className="grid gap-6">
          {decisions.map((decision) => (
            <div key={decision.id} className="bg-white shadow-sm rounded-lg border border-gray-200 overflow-hidden">
              <div className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {decision.protocolcode}
                      </h3>
                      {getDecisionBadge(decision.decision)}
                    </div>
                    
                    <p className="text-gray-600 mb-3">{decision.researchtitle}</p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                        <span>Délibération: {new Date(decision.deliberationdate).toLocaleDateString('fr-FR')}</span>
                      </div>
                      <div className="flex items-center">
                        <User className="h-4 w-4 text-gray-400 mr-2" />
                        <span>Signé par: {decision.presidentname}</span>
                      </div>
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                        <span>Signé le: {new Date(decision.presidentsignaturedate).toLocaleDateString('fr-FR')}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex space-x-2 ml-4">
                    <button
                      onClick={() => setSelectedDecision(decision)}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm font-medium flex items-center"
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      Voir détails
                    </button>
                    {decision.presidentsignature && (
                      <button
                        onClick={() => downloadDecisionPDF(decision)}
                        className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded text-sm font-medium flex items-center"
                      >
                        <Download className="w-4 h-4 mr-1" />
                        Télécharger PDF
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal de détails */}
      {selectedDecision && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border w-11/12 max-w-6xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900">
                  Décision Officielle - {selectedDecision.deliberationnumber}
                </h3>
                <button
                  onClick={() => setSelectedDecision(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircle className="h-6 w-6" />
                </button>
              </div>
              
              <div className="bg-gray-50 p-4 rounded-lg mb-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-gray-900">{selectedDecision.protocolcode}</h4>
                    <p className="text-gray-600">{selectedDecision.researchtitle}</p>
                  </div>
                  <div className="text-right">
                    {getDecisionBadge(selectedDecision.decision)}
                    <p className="text-sm text-gray-500 mt-1">
                      {new Date(selectedDecision.deliberationdate).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Informations du Protocole</h4>
                    <div className="space-y-2 text-sm">
                      <p><span className="font-medium">Investigateur principal:</span> {selectedDecision.principalinvestigator}</p>
                      <p><span className="font-medium">Institution:</span> {selectedDecision.institution || 'Non renseigné'}</p>
                      <p><span className="font-medium">Site de recherche:</span> {selectedDecision.researchsite || 'Non renseigné'}</p>
                      <p><span className="font-medium">Type d'étude:</span> {selectedDecision.studytype || 'Non renseigné'}</p>
                      <p><span className="font-medium">Nombre de participants:</span> {selectedDecision.participants || 'Non renseigné'}</p>
                      <p><span className="font-medium">Durée (mois):</span> {selectedDecision.duration || 'Non renseignée'}</p>
                      <p><span className="font-medium">Référence du demandeur:</span> {selectedDecision.requesterreference}</p>
                      <p><span className="font-medium">Documentation:</span> {selectedDecision.documentation}</p>
                    </div>
                  </div>
                  
                  {selectedDecision.description && (
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Description du projet</h4>
                      <div className="text-sm text-gray-700 bg-gray-50 p-3 rounded-md">
                        {selectedDecision.description}
                      </div>
                    </div>
                  )}
                  
                  {selectedDecision.ethical_considerations && (
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Considérations éthiques</h4>
                      <div className="text-sm text-gray-700 bg-blue-50 p-3 rounded-md">
                        {selectedDecision.ethical_considerations}
                      </div>
                    </div>
                  )}
                  
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Éléments Examinés</h4>
                    <div className="space-y-1 text-sm">
                      <div className="flex items-center">
                        <CheckCircle className={`w-4 h-4 mr-2 ${selectedDecision.scientificconception ? 'text-green-500' : 'text-gray-300'}`} />
                        <span>Conception scientifique</span>
                      </div>
                      <div className="flex items-center">
                        <CheckCircle className={`w-4 h-4 mr-2 ${selectedDecision.participantprotection ? 'text-green-500' : 'text-gray-300'}`} />
                        <span>Protection des participants</span>
                      </div>
                      <div className="flex items-center">
                        <CheckCircle className={`w-4 h-4 mr-2 ${selectedDecision.dataconfidentiality ? 'text-green-500' : 'text-gray-300'}`} />
                        <span>Confidentialité des données</span>
                      </div>
                      <div className="flex items-center">
                        <CheckCircle className={`w-4 h-4 mr-2 ${selectedDecision.consentprocess ? 'text-green-500' : 'text-gray-300'}`} />
                        <span>Processus de consentement</span>
                      </div>
                      <div className="flex items-center">
                        <CheckCircle className={`w-4 h-4 mr-2 ${selectedDecision.researchbudget ? 'text-green-500' : 'text-gray-300'}`} />
                        <span>Budget de recherche</span>
                      </div>
                      <div className="flex items-center">
                        <CheckCircle className={`w-4 h-4 mr-2 ${selectedDecision.cvdocuments ? 'text-green-500' : 'text-gray-300'}`} />
                        <span>CV des investigateurs</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Membres ayant siégé</h4>
                    <div className="bg-blue-50 p-3 rounded-md">
                      {(() => {
                        try {
                          const membres = selectedDecision.memberspresent && selectedDecision.memberspresent !== '[]' 
                            ? JSON.parse(selectedDecision.memberspresent) 
                            : [];
                          return membres.length > 0 ? (
                            membres.map((member: string, index: number) => (
                              <div key={index} className="flex items-center mb-1">
                                <User className="w-4 h-4 mr-2 text-blue-500" />
                                <span className="text-sm">{member}</span>
                              </div>
                            ))
                          ) : (
                            <span className="text-sm text-gray-500">Aucun membre spécifié</span>
                          );
                        } catch (e) {
                          return <span className="text-sm text-gray-500">Aucun membre spécifié</span>;
                        }
                      })()}
                    </div>
                  </div>
                  
                  <div className="bg-green-50 border border-green-200 p-4 rounded-md">
                    <h4 className="font-semibold text-green-800 mb-3">Signatures Officielles</h4>
                    
                    {/* Signature du Rapporteur */}
                    <div className="mb-4">
                      <p className="text-sm font-medium text-gray-700 mb-1">Signature du Rapporteur:</p>
                      {selectedDecision.rapporteursignature && selectedDecision.rapporteursignature.startsWith('data:image') ? (
                        <div className="border border-gray-300 p-2 bg-white rounded">
                          <img src={selectedDecision.rapporteursignature} alt="Signature rapporteur" className="max-h-20 max-w-full" />
                          <p className="text-sm font-medium text-gray-700 mt-1">{selectedDecision.rapporteur}</p>
                        </div>
                      ) : (
                        <p className="text-sm text-gray-500 italic">Aucune signature uploadée</p>
                      )}
                    </div>

                    {/* Signature du Président */}
                    <div className="mb-3">
                      <div className="flex justify-between items-center mb-1">
                        <div>
                          <p className="text-green-700 font-medium">{selectedDecision.presidentname}</p>
                          <p className="text-sm text-green-600">Président du Comité d'Éthique</p>
                        </div>
                        <p className="text-sm text-green-600">
                          {selectedDecision.presidentsignaturedate ? new Date(selectedDecision.presidentsignaturedate).toLocaleDateString('fr-FR') : ''}
                        </p>
                      </div>
                      <p className="text-sm font-medium text-gray-700 mb-1">Signature du Président:</p>
                      {selectedDecision.presidentsignatureuploaded && selectedDecision.presidentsignatureuploaded.startsWith('data:image') ? (
                        <div className="border border-gray-300 p-2 bg-white rounded">
                          <img src={selectedDecision.presidentsignatureuploaded} alt="Signature président" className="max-h-20 max-w-full" />
                        </div>
                      ) : (
                        <p className="text-sm text-gray-500 italic">Aucune signature uploadée</p>
                      )}
                    </div>

                    <button
                      onClick={() => downloadDecisionPDF(selectedDecision)}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm font-medium flex items-center gap-2 mt-2"
                    >
                      <Download className="w-4 h-4" />
                      Télécharger en PDF
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                {selectedDecision.observations && (
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Observations</h4>
                    <p className="text-gray-700 bg-blue-50 p-3 rounded-md">
                      {selectedDecision.observations}
                    </p>
                  </div>
                )}
                
                {selectedDecision.reserves && (
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Réserves</h4>
                    <p className="text-gray-700 bg-yellow-50 p-3 rounded-md">
                      {selectedDecision.reserves}
                    </p>
                  </div>
                )}
                
                {selectedDecision.recommendations && (
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Recommandations</h4>
                    <p className="text-gray-700 bg-green-50 p-3 rounded-md">
                      {selectedDecision.recommendations}
                    </p>
                  </div>
                )}
              </div>
              
              <div className="mt-8 flex justify-end space-x-3">
                <button
                  onClick={() => setSelectedDecision(null)}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResearcherDecisions;
