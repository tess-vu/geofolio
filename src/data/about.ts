export interface LedgerEntry {
  org: string;
  detail: string;
}

/** `active: true` marks current position / ongoing volunteering w/ red triangle on /about. */
export interface ActiveLedgerEntry extends LedgerEntry {
  active?: boolean;
}

export const ABOUT: {
  lede: string;
  /** Vietnamese for translate toggle */
  ledeVi: string;
  paragraphs: string[];
  /** same order as `paragraphs` */
  paragraphsVi: string[];
  education: LedgerEntry[];
  professional: ActiveLedgerEntry[];
  volunteering: ActiveLedgerEntry[];
  leadership: LedgerEntry[];
} = {
  lede: 'Scaling Deep Learning, Computer Vision, and GeoAI to engineer rigorous models grounded in physical and social complexities.',
  paragraphs: [
    'As an interdisciplinary individual who dabbles in research, my work sits at the intersection of the environment, GeoAI, healthcare, and urban systems. I possess a persistent curiosity about how data, place, and equity interact.',
    "Influenced by my background in environmental studies, spatial analytics, and machine learning, I explore the design and applications of computational tools that make hidden risks visible. My work integrates field-based sampling, remote sensing, computer vision, deep learning, spatial statistics, and civic technology. I've built systems based on Google Street View image segmentation to quantifying a variety of complex urban issues using spatial econometric modeling.",
    'Before graduate school, I worked in telecommunications designing and splicing fiber optic cable routes in primarily suburban and rural areas, in cancer research biorepository preparing hazardous specimens and storing sensitive health data, and often in diverse local community advocacy.',
    'All of these experiences shaped my commitment to producing data and science that are technically rigorous and grounded in my lived experience and interactions. Across every project I want to bring a reflective, systems-oriented approach: using data to predict, understand, explain, and intervene.',
  ],
  ledeVi:
    'Tôi ứng dụng học sâu, thị giác máy tính và GeoAI trên quy mô lớn để xây dựng những mô hình vừa chặt chẽ về phương pháp, vừa phản ánh được mối liên hệ phức tạp giữa môi trường sống và các yếu tố xã hội ở từng nơi.',
  paragraphsVi: [
    'Tôi làm việc liên ngành, chủ yếu trong các lĩnh vực môi trường, GeoAI, y tế và hệ thống đô thị. Thỉnh thoảng tôi cũng tham gia nghiên cứu. Tôi vẫn hay tự hỏi dữ liệu, nơi mình sống và sự công bằng có liên hệ với nhau ra sao.',
    'Dựa vào những gì đã học về môi trường, phân tích không gian và học máy, tôi tìm cách thiết kế và ứng dụng các công cụ tính toán để phát hiện những rủi ro dễ bị bỏ sót. Tôi kết hợp việc lấy mẫu ngoài thực địa với viễn thám, thị giác máy tính, học sâu, thống kê không gian và công nghệ phục vụ cộng đồng. Chẳng hạn, tôi từng xây dựng các hệ thống dựa trên kỹ thuật phân đoạn ảnh Google Street View. Tôi cũng từng dùng mô hình kinh tế lượng không gian để đo lường nhiều vấn đề phức tạp ở đô thị.',
    'Trước khi học cao học, tôi từng làm trong ngành viễn thông, thiết kế các tuyến cáp quang và trực tiếp hàn nối sợi quang, chủ yếu ở vùng ngoại ô và nông thôn. Tôi cũng từng làm ở một ngân hàng mẫu sinh học phục vụ nghiên cứu ung thư. Ở đó, tôi phụ trách chuẩn bị các mẫu sinh học có nguy cơ gây hại và lưu trữ dữ liệu sức khỏe nhạy cảm. Ngoài ra, tôi thường tham gia vận động cho quyền lợi của nhiều nhóm dân cư ở địa phương.',
    'Những trải nghiệm đó đã định hình cách tôi làm nghiên cứu. Tôi muốn những bộ dữ liệu mình xây dựng và những nghiên cứu mình thực hiện vừa chặt chẽ về phương pháp, vừa gắn với những gì tôi đã trải qua và học được từ những người tôi gặp. Trong mỗi dự án, tôi muốn dành thời gian nhìn lại cách mình đặt vấn đề và tìm hiểu xem các yếu tố trong hệ thống tác động qua lại ra sao. Tôi dùng dữ liệu để dự báo điều gì có thể xảy ra, hiểu và lý giải vì sao, rồi tìm cách can thiệp.',
  ],
  professional: [
    { org: 'Esri', detail: 'Geospatial Solution Engineer, Civilian Sciences', active: true },
    { org: 'Distributed Research Institute (DAIR)', detail: 'Graduate Consultant', active: false },
    { org: 'Philly Emerging Contaminants Initiative', detail: 'Community Fellow', active: false },
    { org: 'TDS Telecommunications', detail: 'Network Specialist (Geospatial Engineer)', active: false },
    { org: 'TDS Telecommunications', detail: 'GIS Intern', active: false },
    { org: 'Huntsman Cancer Institute', detail: 'Research Associate', active: false },
  ],
  education: [
    { org: 'University of Pennsylvania', detail: 'Urban Spatial Analytics, Masters' },
    { org: 'University of Utah', detail: 'Environmental Studies, Honors BS' },
    { org: 'Harvard University', detail: 'GIS Institute, Center for Geographic Analysis' },
    { org: 'Oxford University', detail: 'Hertford College, Consortium for Human Rights' },
    { org: 'University of Iowa', detail: 'Edge of Space, Mission and Instrument Design for Space Flight' },
  ],
  volunteering: [
    { org: 'Distributed Research Institute (DAIR)', detail: 'Research Volunteer', active: true },
    { org: 'Civic Tech DC', detail: 'BikeScore DC Volunteer, Community Research and Modeling', active: true },
  ],
  leadership: [
    {
      org: 'George Washington University Open Source Program Office × Civic Tech DC',
      detail: 'Civic Hackathon, Community Research Lead and Modeling Moderator',
    },
    { org: 'UNICEF Red', detail: 'President of University of Utah Chapter' },
    { org: 'UNICEF Red', detail: 'Design and Education Chair of University of Utah Chapter' },
  ],
};
